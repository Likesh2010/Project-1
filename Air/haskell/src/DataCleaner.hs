module DataCleaner (
    cleanData,
    normalizePM
) where

import DataLoader

-- Default filling
fill :: Maybe Float -> Float -> Float
fill (Just x) _ = x
fill Nothing d  = d

-- Clean one record
cleanOne :: PollutionRecord -> PollutionRecord
cleanOne (PollutionRecord c p lat lon st ind t) =
    PollutionRecord
        c
        (Just (fill p 50))
        lat
        lon
        st
        (Just (fill ind 1))
        (Just (fill t 1))

cleanData :: [PollutionRecord] -> [PollutionRecord]
cleanData = map cleanOne

-- =========================
-- NORMALIZATION (OPTIONAL)
-- =========================

normalizePM :: [PollutionRecord] -> [PollutionRecord]
normalizePM records =
    let values = [v | PollutionRecord { pm25 = Just v } <- records]
    in if null values
       then records
       else let maxVal = maximum values
            in map (scale maxVal) records

scale :: Float -> PollutionRecord -> PollutionRecord
scale maxVal r@PollutionRecord { pm25 = Just v } =
    r { pm25 = Just (v / maxVal) }
scale _ r = r