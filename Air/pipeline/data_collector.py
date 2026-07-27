"""
Hourly Data Collection System for Air Pollution Project
Collects and stores CPCB + Industry data every hour
"""

import os
import sys
import pandas as pd
import logging
from datetime import datetime
from pathlib import Path
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
import pytz

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(__file__))

from fetch_cpcb import fetch_cpcb_data
from fetch_industry import fetch_osm_data
from config import MIN_LAT, MAX_LAT, MIN_LON, MAX_LON

# ========================
# LOGGING SETUP
# ========================

log_dir = Path(__file__).parent.parent / "logs"
log_dir.mkdir(exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(log_dir / 'data_collector.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# ========================
# DATA STORAGE CONFIGURATION
# ========================

DATA_STORAGE_DIR = Path(__file__).parent.parent / "data" / "collected"
DATA_STORAGE_DIR.mkdir(parents=True, exist_ok=True)

CITY_DATA_DIR = DATA_STORAGE_DIR / "by_city"
CITY_DATA_DIR.mkdir(exist_ok=True)

AGGREGATED_DATA_DIR = DATA_STORAGE_DIR / "aggregated"
AGGREGATED_DATA_DIR.mkdir(exist_ok=True)

HOURLY_ARCHIVE_DIR = DATA_STORAGE_DIR / "hourly_archives"
HOURLY_ARCHIVE_DIR.mkdir(exist_ok=True)

# ========================
# DATA COLLECTION FUNCTIONS
# ========================

def collect_cpcb_data():
    """Fetch CPCB air quality data"""
    try:
        logger.info("🌍 Fetching CPCB data...")
        cpcb_data = fetch_cpcb_data()
        logger.info(f"✅ CPCB fetch successful: {len(cpcb_data)} records")
        return cpcb_data
    except Exception as e:
        logger.error(f"❌ CPCB fetch failed: {str(e)}")
        return pd.DataFrame()

def collect_industry_data():
    """Fetch industry/pollution source data"""
    try:
        logger.info("🏭 Fetching industry data...")
        industry_data = fetch_osm_data()
        logger.info(f"✅ Industry fetch successful: {len(industry_data)} records")
        return industry_data
    except Exception as e:
        logger.error(f"❌ Industry fetch failed: {str(e)}")
        return pd.DataFrame()

def aggregate_data(cpcb_data, industry_data):
    """Combine CPCB and industry data"""
    try:
        logger.info("🔄 Aggregating CPCB and industry data...")
        
        # Add timestamp
        timestamp = datetime.now(pytz.UTC).isoformat()
        
        cpcb_data['source'] = 'CPCB'
        cpcb_data['collection_timestamp'] = timestamp
        cpcb_data['collection_date'] = datetime.now().date()
        
        industry_data['source'] = 'Industry'
        industry_data['collection_timestamp'] = timestamp
        industry_data['collection_date'] = datetime.now().date()
        
        # Note: CPCB data has city, Industry has lat/lon
        # Keeping them separate since they have different structures
        return cpcb_data, industry_data
    except Exception as e:
        logger.error(f"❌ Aggregation failed: {str(e)}")
        return pd.DataFrame(), pd.DataFrame()

def store_city_data(cpcb_data):
    """Store CPCB data in separate files by city"""
    try:
        logger.info("💾 Storing data by city...")
        
        for city in cpcb_data['city'].unique():
            if pd.isna(city) or city == "":
                continue
            
            city_records = cpcb_data[cpcb_data['city'] == city].copy()
            
            # Create city file path
            city_file = CITY_DATA_DIR / f"{city.lower().replace(' ', '_')}.csv"
            
            # Append to existing file or create new
            if city_file.exists():
                existing_data = pd.read_csv(city_file)
                city_records = pd.concat([existing_data, city_records], ignore_index=True)
            
            city_records.to_csv(city_file, index=False)
            logger.info(f"   ✓ {city}: {len(city_records)} records")
        
        logger.info(f"✅ Stored city data: {len(cpcb_data['city'].unique())} cities")
    except Exception as e:
        logger.error(f"❌ City data storage failed: {str(e)}")

def store_aggregated_data(cpcb_data, industry_data):
    """Store aggregated data in timestamped files"""
    try:
        logger.info("💾 Storing aggregated data...")
        
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # Store CPCB aggregated
        if not cpcb_data.empty:
            cpcb_file = AGGREGATED_DATA_DIR / f"cpcb_{timestamp}.csv"
            cpcb_data.to_csv(cpcb_file, index=False)
            logger.info(f"   ✓ CPCB aggregated: {cpcb_file.name}")
        
        # Store Industry aggregated
        if not industry_data.empty:
            industry_file = AGGREGATED_DATA_DIR / f"industry_{timestamp}.csv"
            industry_data.to_csv(industry_file, index=False)
            logger.info(f"   ✓ Industry aggregated: {industry_file.name}")
        
        logger.info("✅ Aggregated data stored")
    except Exception as e:
        logger.error(f"❌ Aggregated data storage failed: {str(e)}")

def store_hourly_archive(cpcb_data, industry_data):
    """Store complete hourly archive for long-term analysis"""
    try:
        logger.info("📦 Creating hourly archive...")
        
        timestamp = datetime.now().strftime("%Y/%m/%d")
        archive_subdir = HOURLY_ARCHIVE_DIR / timestamp
        archive_subdir.mkdir(parents=True, exist_ok=True)
        
        hour_timestamp = datetime.now().strftime("%H_%M_%S")
        
        if not cpcb_data.empty:
            cpcb_file = archive_subdir / f"cpcb_{hour_timestamp}.csv"
            cpcb_data.to_csv(cpcb_file, index=False)
        
        if not industry_data.empty:
            industry_file = archive_subdir / f"industry_{hour_timestamp}.csv"
            industry_data.to_csv(industry_file, index=False)
        
        logger.info(f"✅ Hourly archive created: {archive_subdir}")
    except Exception as e:
        logger.error(f"❌ Hourly archive failed: {str(e)}")

def hourly_collection_job():
    """Main job that runs every hour"""
    try:
        logger.info("=" * 60)
        logger.info(f"🚀 HOURLY DATA COLLECTION STARTED - {datetime.now()}")
        logger.info("=" * 60)
        
        # Collect data
        cpcb_data = collect_cpcb_data()
        industry_data = collect_industry_data()
        
        # Aggregate
        cpcb_data, industry_data = aggregate_data(cpcb_data, industry_data)
        
        # Store in multiple ways
        if not cpcb_data.empty:
            store_city_data(cpcb_data)
        
        store_aggregated_data(cpcb_data, industry_data)
        store_hourly_archive(cpcb_data, industry_data)
        
        logger.info("=" * 60)
        logger.info("✅ HOURLY COLLECTION COMPLETED SUCCESSFULLY")
        logger.info("=" * 60)
        
    except Exception as e:
        logger.error(f"💥 CRITICAL ERROR IN HOURLY JOB: {str(e)}", exc_info=True)

# ========================
# SCHEDULER SETUP
# ========================

def start_scheduler():
    """Start the background scheduler"""
    scheduler = BackgroundScheduler(timezone=pytz.UTC)
    
    # Add job: run every 1 hour
    scheduler.add_job(
        hourly_collection_job,
        IntervalTrigger(hours=1),
        id='hourly_data_collection',
        name='Hourly Data Collection',
        replace_existing=True,
        coalesce=True,
        max_instances=1
    )
    
    scheduler.add_job(
        lambda: logger.info("🔄 Scheduler is running - next collection in ~1 hour"),
        IntervalTrigger(hours=1),
        id='scheduler_heartbeat',
        name='Scheduler Heartbeat',
        replace_existing=True
    )
    
    try:
        logger.info("Starting scheduler...")
        scheduler.start()
        logger.info("✅ Scheduler started successfully!")
        logger.info(f"📍 Data will be collected every 1 hour")
        logger.info(f"📁 Storage location: {DATA_STORAGE_DIR}")
        
        # Run first collection immediately on startup
        logger.info("Running initial collection...")
        hourly_collection_job()
        
        return scheduler
    except Exception as e:
        logger.error(f"❌ Failed to start scheduler: {str(e)}", exc_info=True)
        raise

# ========================
# MAIN
# ========================

if __name__ == "__main__":
    try:
        logger.info("=" * 60)
        logger.info("🎯 AIR POLLUTION DATA COLLECTOR STARTING")
        logger.info("=" * 60)
        
        scheduler = start_scheduler()
        
        logger.info("\n💡 Press Ctrl+C to stop the scheduler\n")
        
        # Keep the scheduler running
        try:
            while True:
                import time
                time.sleep(1)
        except KeyboardInterrupt:
            logger.info("\n⏹️  Shutting down scheduler...")
            scheduler.shutdown()
            logger.info("✅ Scheduler stopped")
            
    except Exception as e:
        logger.error(f"💥 FATAL ERROR: {str(e)}", exc_info=True)
        sys.exit(1)
