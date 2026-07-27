module PollutionModel (
    ExposureRecord(..),
    computeExposure
) where

import DataLoader

data ExposureRecord = ExposureRecord {
    cityName :: String,
    latVal   :: Float,
    lonVal   :: Float,
    pm25Val  :: Float,
    stateVal :: String,
    exposure :: Float
} deriving (Show)

computeOne :: PollutionRecord -> Maybe ExposureRecord
computeOne (PollutionRecord c pm lat lon st ind t) =
    case (pm, ind, t) of
        (Just p, Just i, Just tf) ->
            let expVal = p * i * tf
            in Just $ ExposureRecord c lat lon p st expVal
        _ -> Nothing

computeExposure :: [PollutionRecord] -> [ExposureRecord]
computeExposure records = [r | Just r <- map computeOne records]