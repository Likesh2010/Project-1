module Anomaly (
    detectAnomalies
) where

import PollutionModel

detectAnomalies :: [ExposureRecord] -> [ExposureRecord]
detectAnomalies [] = []
detectAnomalies xs = filter isAnomaly xs
  where
    avgExposure = sum (map exposure xs) / fromIntegral (length xs)
    stdDeviation = sqrt (sum (map (\x -> (exposure x - avgExposure)^2) xs) / fromIntegral (length xs))
    isAnomaly x = if stdDeviation == 0 then False else abs (exposure x - avgExposure) > 2 * stdDeviation
