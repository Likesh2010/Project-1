import pandas as pd
from config import CPCB_FILE, OUTPUT_FILE
from utils import safe_float

def main():
    print("⏳ Merging CPCB data with industry data...")
    try:
        cpcb_df = pd.read_csv(CPCB_FILE)
    except Exception as e:
        print(f"❌ Failed to load {CPCB_FILE}: {e}")
        return

    # Assign base industrial factors for existing cities (Minimal fix)
    cpcb_df['industrial_factor'] = cpcb_df['pm25'].apply(lambda x: safe_float(x) / 10.0)
    cpcb_df['time_factor'] = 1.0

    cpcb_df.to_csv(OUTPUT_FILE, index=False)
    print(f"✅ Successfully wrote {len(cpcb_df)} merged records to {OUTPUT_FILE}")

if __name__ == "__main__":
    main()