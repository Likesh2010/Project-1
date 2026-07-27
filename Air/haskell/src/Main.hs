module Main where

import DataLoader
import DataCleaner
import PollutionModel
import Statistics
import TimeSeries
import Cluster
import Quality
import Anomaly
import Simulation
import Export

main :: IO ()
main = do
    putStrLn "===================================="
    putStrLn " ADVANCED AIR POLLUTION SYSTEM"
    putStrLn "===================================="

    -- Load data
    raw <- loadCSV "../../data/merged_data.csv"

    -- Quality
    putStrLn (reportQuality raw)

    -- Clean
    let cleaned = cleanData raw

    -- Model
    let exposures = computeExposure cleaned

    -- Stats
    let avg = meanExposure exposures
    let sd  = stddev exposures

    putStrLn ("\nMean Exposure: " ++ show avg)
    putStrLn ("Std Dev: " ++ show sd)

    -- Clustering
    let clusters = cluster exposures
    putStrLn ("Clusters found: " ++ show (length clusters))

    -- Anomalies
    let anomalies = detectAnomalies exposures
    putStrLn ("Anomalies: " ++ show (length anomalies))

    -- Simulation
    let simulated = simulateIncrease 1.2 exposures
    putStrLn ("Simulation sample:")
    mapM_ print (take 3 simulated)

    -- Export
    exportCSV "../../output/result.csv" exposures
    exportJSON "../../output/results.json" exposures

    putStrLn "\nSYSTEM COMPLETE"