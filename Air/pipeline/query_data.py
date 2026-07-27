"""
Data Query Utility for Collected Air Pollution Data
Access and analyze hourly collected data
"""

import pandas as pd
import json
from pathlib import Path
from datetime import datetime, timedelta
import sys

DATA_STORAGE_DIR = Path(__file__).parent.parent / "data" / "collected"

class DataQueryEngine:
    """Query and retrieve collected data"""
    
    def __init__(self):
        self.city_dir = DATA_STORAGE_DIR / "by_city"
        self.aggregated_dir = DATA_STORAGE_DIR / "aggregated"
        self.archive_dir = DATA_STORAGE_DIR / "hourly_archives"
    
    def list_available_cities(self):
        """Get list of all cities with collected data"""
        if not self.city_dir.exists():
            return []
        
        cities = []
        for file in self.city_dir.glob("*.csv"):
            city_name = file.stem.replace("_", " ").title()
            file_size = file.stat().st_size / 1024  # KB
            record_count = len(pd.read_csv(file))
            cities.append({
                "name": city_name,
                "records": record_count,
                "size_kb": round(file_size, 2)
            })
        
        return sorted(cities, key=lambda x: x["records"], reverse=True)
    
    def get_city_data(self, city_name, limit=None):
        """Get all collected data for a specific city"""
        city_file = self.city_dir / f"{city_name.lower().replace(' ', '_')}.csv"
        
        if not city_file.exists():
            raise FileNotFoundError(f"No data found for city: {city_name}")
        
        df = pd.read_csv(city_file)
        
        if limit:
            df = df.tail(limit)
        
        return df
    
    def get_latest_city_readings(self, city_name):
        """Get the latest readings for a city"""
        df = self.get_city_data(city_name)
        return df.tail(1).to_dict('records')[0] if not df.empty else None
    
    def get_city_statistics(self, city_name):
        """Get statistical summary for a city"""
        df = self.get_city_data(city_name)
        
        numeric_cols = df.select_dtypes(include=['number']).columns
        
        stats = {
            "city": city_name,
            "total_records": len(df),
            "date_range": {
                "first": str(df['collection_timestamp'].min()) if 'collection_timestamp' in df.columns else "N/A",
                "last": str(df['collection_timestamp'].max()) if 'collection_timestamp' in df.columns else "N/A"
            }
        }
        
        for col in numeric_cols:
            if col not in ['lat', 'lon']:  # Skip coordinates
                stats[f"{col}_stats"] = {
                    "min": round(float(df[col].min()), 2),
                    "max": round(float(df[col].max()), 2),
                    "mean": round(float(df[col].mean()), 2),
                    "latest": round(float(df[col].iloc[-1]), 2) if len(df) > 0 else None
                }
        
        return stats
    
    def compare_cities(self, cities_list, metric="pm25"):
        """Compare metrics across multiple cities"""
        comparison = {}
        
        for city in cities_list:
            try:
                latest = self.get_latest_city_readings(city)
                if latest:
                    comparison[city] = {
                        "timestamp": latest.get('collection_timestamp', 'N/A'),
                        "data": {k: v for k, v in latest.items() 
                                if isinstance(v, (int, float)) and k != 'lat' and k != 'lon'}
                    }
            except FileNotFoundError:
                comparison[city] = {"error": "No data found"}
        
        return comparison
    
    def get_daily_summary(self, date_str=None):
        """Get summary of all data collected on a specific date"""
        if not date_str:
            date_str = datetime.now().strftime("%Y/%m/%d")
        
        archive_subdir = self.archive_dir / date_str
        
        if not archive_subdir.exists():
            return {"error": f"No data for date: {date_str}"}
        
        summary = {
            "date": date_str,
            "files": [],
            "total_records": 0
        }
        
        for file in archive_subdir.glob("*.csv"):
            df = pd.read_csv(file)
            summary["files"].append({
                "name": file.name,
                "records": len(df),
                "timestamp": file.stat().st_mtime
            })
            summary["total_records"] += len(df)
        
        return summary
    
    def export_city_data(self, city_name, output_file=None):
        """Export city data to a file"""
        if not output_file:
            output_file = Path.cwd() / f"{city_name.replace(' ', '_')}_export.csv"
        
        df = self.get_city_data(city_name)
        df.to_csv(output_file, index=False)
        
        return str(output_file)
    
    def get_collection_statistics(self):
        """Get overall collection statistics"""
        cities = self.list_available_cities()
        
        stats = {
            "total_cities": len(cities),
            "total_records": sum(c["records"] for c in cities),
            "total_storage_kb": sum(c["size_kb"] for c in cities),
            "last_updated": datetime.now().isoformat()
        }
        
        return stats


# ========================
# COMMAND LINE INTERFACE
# ========================

def print_header(text):
    """Print a formatted header"""
    print("\n" + "=" * 60)
    print(f"  {text}")
    print("=" * 60)

def main():
    """CLI interface for data queries"""
    engine = DataQueryEngine()
    
    print_header("Air Pollution Data Query Engine")
    
    if len(sys.argv) < 2:
        # Interactive mode
        print("\nAvailable Commands:")
        print("  1. List cities - Show all cities with collected data")
        print("  2. City data - Get data for a specific city")
        print("  3. City stats - Get statistics for a city")
        print("  4. Compare - Compare multiple cities")
        print("  5. Statistics - Overall collection statistics")
        print("  6. Exit")
        
        while True:
            print()
            choice = input("Enter command (1-6): ").strip()
            
            if choice == "1":
                print_header("Available Cities")
                cities = engine.list_available_cities()
                for i, city in enumerate(cities, 1):
                    print(f"{i}. {city['name']:30} | Records: {city['records']:6} | Size: {city['size_kb']:.2f} KB")
            
            elif choice == "2":
                city_name = input("Enter city name: ").strip()
                try:
                    df = engine.get_city_data(city_name, limit=10)
                    print_header(f"Latest 10 Records for {city_name}")
                    print(df.to_string())
                except FileNotFoundError as e:
                    print(f"\n❌ Error: {e}")
            
            elif choice == "3":
                city_name = input("Enter city name: ").strip()
                try:
                    stats = engine.get_city_statistics(city_name)
                    print_header(f"Statistics for {city_name}")
                    print(json.dumps(stats, indent=2))
                except FileNotFoundError as e:
                    print(f"\n❌ Error: {e}")
            
            elif choice == "4":
                cities_input = input("Enter city names (comma-separated): ").strip()
                cities = [c.strip() for c in cities_input.split(",")]
                comparison = engine.compare_cities(cities)
                print_header("City Comparison")
                print(json.dumps(comparison, indent=2))
            
            elif choice == "5":
                stats = engine.get_collection_statistics()
                print_header("Collection Statistics")
                print(json.dumps(stats, indent=2))
            
            elif choice == "6":
                print("\n✅ Goodbye!")
                break
            
            else:
                print("❌ Invalid choice. Please enter 1-6.")
    
    else:
        # Command-line mode
        command = sys.argv[1].lower()
        
        if command == "list":
            cities = engine.list_available_cities()
            print(json.dumps(cities, indent=2))
        
        elif command == "city" and len(sys.argv) > 2:
            city_name = sys.argv[2]
            df = engine.get_city_data(city_name)
            print(df.to_json(orient='records', indent=2))
        
        elif command == "stats":
            stats = engine.get_collection_statistics()
            print(json.dumps(stats, indent=2))

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⏹️  Interrupted by user")
    except Exception as e:
        print(f"\n❌ Error: {e}")
        sys.exit(1)
