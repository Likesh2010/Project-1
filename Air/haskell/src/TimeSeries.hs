module TimeSeries (
    groupByCity,
    computeTrend,
    weightedAverage,
    predictNext
) where

import DataLoader

-- =========================
-- GROUP BY CITY
-- =========================

groupByCity :: [PollutionRecord] -> [(String, [PollutionRecord])]
groupByCity [] = []
groupByCity (r:rs) =
    let same = filter (\x -> city x == city r) rs
        rest = filter (\x -> city x /= city r) rs
    in (city r, r:same) : groupByCity rest

-- =========================
-- WEIGHTED AVERAGE
-- =========================

weightedAverage :: [Float] -> Float
weightedAverage [] = 0.0
weightedAverage xs =
    let weights = [1..fromIntegral (length xs)]
        weighted = zipWith (*) xs weights
    in sum weighted / sum weights

-- =========================
-- TREND
-- =========================

computeTrend :: [Float] -> String
computeTrend [] = "No Data"
computeTrend [_] = "No Trend"
computeTrend xs@(first:_) =
    let avg = weightedAverage xs
    in if avg > first then "Increasing"
       else if avg < first then "Decreasing"
       else "Stable"

-- =========================
-- PREDICTION
-- =========================

predictNext :: [Float] -> Float
predictNext [] = 0.0
predictNext [x] = x
predictNext xs =
    let n = fromIntegral (length xs)
        xVals = [1..n]
        yVals = xs

        sumX = sum xVals
        sumY = sum yVals
        sumXY = sum (zipWith (*) xVals yVals)
        sumX2 = sum (map (^2) xVals)

        denom = n*sumX2 - sumX^2
        slope = if denom == 0 then 0.0 else (n*sumXY - sumX*sumY) / denom
        intercept = (sumY - slope*sumX) / n

        nextX = n + 1
    in slope * nextX + intercept