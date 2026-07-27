"""
Data Management Utility
Archive, compress, and manage collected data
"""

import pandas as pd
import json
import zipfile
from pathlib import Path
from datetime import datetime, timedelta
import shutil
import sys

DATA_STORAGE_DIR = Path(__file__).parent.parent / "data" / "collected"
ARCHIVE_DIR = DATA_STORAGE_DIR / "archives"

class DataManager:
    """Manage collected data - archive, cleanup, compress"""
    
    def __init__(self):
        self.archive_dir = ARCHIVE_DIR
        self.archive_dir.mkdir(exist_ok=True)
    
    def get_storage_size(self):
        """Calculate total storage used"""
        total_size = 0
        if DATA_STORAGE_DIR.exists():
            for path in DATA_STORAGE_DIR.rglob('*'):
                if path.is_file():
                    total_size += path.stat().st_size
        return total_size / (1024 * 1024)  # Convert to MB
    
    def archive_old_data(self, days_old=30):
        """Archive data older than specified days"""
        archive_subdir = self.archive_dir / f"archive_{datetime.now().strftime('%Y%m%d')}"
        archive_subdir.mkdir(exist_ok=True)
        
        cutoff_date = datetime.now() - timedelta(days=days_old)
        
        for file in (DATA_STORAGE_DIR / "hourly_archives").rglob("*.csv"):
            # Check file modification time
            mtime = datetime.fromtimestamp(file.stat().st_mtime)
            
            if mtime < cutoff_date:
                # Move to archive
                dest = archive_subdir / file.relative_to(DATA_STORAGE_DIR / "hourly_archives")
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.move(str(file), str(dest))
                print(f"✓ Archived: {file.name}")
        
        return archive_subdir
    
    def merge_city_data(self, city_name):
        """Get merged data for a city across all files"""
        city_file = (DATA_STORAGE_DIR / "by_city") / f"{city_name.lower().replace(' ', '_')}.csv"
        
        if city_file.exists():
            df = pd.read_csv(city_file)
            return df
        return None
    
    def export_date_range(self, city_name, start_date, end_date):
        """Export data for a city within a date range"""
        df = self.merge_city_data(city_name)
        
        if df is None:
            return None
        
        # Filter by date range
        if 'collection_timestamp' in df.columns:
            df['date'] = pd.to_datetime(df['collection_timestamp']).dt.date
            df = df[(df['date'] >= pd.to_datetime(start_date).date()) & 
                   (df['date'] <= pd.to_datetime(end_date).date())]
        
        return df
    
    def create_monthly_report(self, year, month):
        """Create a summary report for a month"""
        archive_subdir = DATA_STORAGE_DIR / "hourly_archives" / f"{year:04d}/{month:02d}"
        
        if not archive_subdir.exists():
            return {"error": f"No data for {year}-{month:02d}"}
        
        report = {
            "year": year,
            "month": month,
            "files": 0,
            "total_records": 0,
            "cities": set(),
            "date_range": {"start": None, "end": None}
        }
        
        for file in archive_subdir.rglob("*.csv"):
            df = pd.read_csv(file)
            report["files"] += 1
            report["total_records"] += len(df)
            
            if 'city' in df.columns:
                report["cities"].update(df['city'].unique())
            
            if 'collection_timestamp' in df.columns:
                timestamps = pd.to_datetime(df['collection_timestamp'])
                min_time = timestamps.min()
                max_time = timestamps.max()
                
                if report["date_range"]["start"] is None:
                    report["date_range"]["start"] = min_time.isoformat()
                if max_time > pd.to_datetime(report["date_range"]["end"] or "1970"):
                    report["date_range"]["end"] = max_time.isoformat()
        
        report["cities"] = list(report["cities"])
        return report
    
    def compress_old_archives(self, days_old=90):
        """Compress archive directories that are old"""
        archive_date = datetime.now() - timedelta(days=days_old)
        
        for date_dir in (DATA_STORAGE_DIR / "hourly_archives").glob("????/??/??"):
            try:
                dir_date = datetime.strptime(str(date_dir.relative_to(DATA_STORAGE_DIR / "hourly_archives")), "%Y/%m/%d")
                
                if dir_date < archive_date:
                    zip_path = self.archive_dir / f"{date_dir.name}_archive.zip"
                    
                    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
                        for file in date_dir.rglob("*.csv"):
                            zipf.write(file, file.relative_to(date_dir))
                    
                    shutil.rmtree(date_dir)
                    print(f"✓ Compressed: {zip_path.name}")
            except Exception as e:
                print(f"⚠️  Skipping {date_dir}: {e}")
    
    def get_storage_info(self):
        """Get detailed storage information"""
        info = {
            "total_size_mb": round(self.get_storage_size(), 2),
            "locations": {}
        }
        
        for location in ["by_city", "aggregated", "hourly_archives", "archives"]:
            loc_path = DATA_STORAGE_DIR / location
            if loc_path.exists():
                size = sum(f.stat().st_size for f in loc_path.rglob('*') if f.is_file()) / (1024 * 1024)
                file_count = len(list(loc_path.rglob("*.csv")))
                info["locations"][location] = {
                    "size_mb": round(size, 2),
                    "files": file_count
                }
        
        return info
    
    def cleanup_empty_archives(self):
        """Remove empty archive directories"""
        removed = 0
        for dir_path in (DATA_STORAGE_DIR / "hourly_archives").rglob("*"):
            if dir_path.is_dir() and not any(dir_path.iterdir()):
                shutil.rmtree(dir_path)
                removed += 1
        
        return removed


# ========================
# CLI
# ========================

def main():
    """Command-line interface"""
    manager = DataManager()
    
    if len(sys.argv) < 2:
        print("\n" + "=" * 60)
        print("  Data Management Utility")
        print("=" * 60)
        print("\nAvailable Commands:")
        print("  1. Storage info - Check storage usage")
        print("  2. Archive old - Archive data older than N days")
        print("  3. Compress - Compress old archives")
        print("  4. Monthly report - Get summary for a month")
        print("  5. Cleanup empty - Remove empty directories")
        print("  6. Exit")
        
        while True:
            print()
            choice = input("Enter command (1-6): ").strip()
            
            if choice == "1":
                info = manager.get_storage_info()
                print("\n" + "=" * 60)
                print("  Storage Information")
                print("=" * 60)
                print(json.dumps(info, indent=2))
            
            elif choice == "2":
                days = input("Archive data older than how many days? (default: 30): ").strip()
                days = int(days) if days.isdigit() else 30
                archive_dir = manager.archive_old_data(days)
                print(f"\n✅ Data archived to: {archive_dir}")
            
            elif choice == "3":
                days = input("Compress archives older than how many days? (default: 90): ").strip()
                days = int(days) if days.isdigit() else 90
                print(f"\nCompressing archives older than {days} days...")
                manager.compress_old_archives(days)
                print("✅ Compression complete")
            
            elif choice == "4":
                year = input("Enter year (YYYY): ").strip()
                month = input("Enter month (MM): ").strip()
                if year.isdigit() and month.isdigit():
                    report = manager.create_monthly_report(int(year), int(month))
                    print("\n" + "=" * 60)
                    print("  Monthly Report")
                    print("=" * 60)
                    print(json.dumps(report, indent=2, default=str))
                else:
                    print("❌ Invalid input")
            
            elif choice == "5":
                removed = manager.cleanup_empty_archives()
                print(f"\n✅ Removed {removed} empty directories")
            
            elif choice == "6":
                print("\n✅ Goodbye!")
                break
            
            else:
                print("❌ Invalid choice")
    
    else:
        command = sys.argv[1].lower()
        
        if command == "info":
            info = manager.get_storage_info()
            print(json.dumps(info, indent=2))
        
        elif command == "archive" and len(sys.argv) > 2:
            days = int(sys.argv[2])
            manager.archive_old_data(days)
            print("✅ Archive complete")
        
        elif command == "compress" and len(sys.argv) > 2:
            days = int(sys.argv[2])
            manager.compress_old_archives(days)
            print("✅ Compression complete")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n⏹️  Interrupted")
    except Exception as e:
        print(f"\n❌ Error: {e}")
