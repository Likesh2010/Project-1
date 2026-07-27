module Export (
    exportCSV,
    exportJSON
) where

import PollutionModel

exportCSV :: FilePath -> [ExposureRecord] -> IO ()
exportCSV path records = do
    let header = "City,Lat,Lon,PM25,State,Exposure"
    let rows = map toLine records
    writeFile path (unlines (header : rows))

toLine :: ExposureRecord -> String
toLine r =
    cityName r ++ "," ++
    show (latVal r) ++ "," ++
    show (lonVal r) ++ "," ++
    show (pm25Val r) ++ "," ++
    stateVal r ++ "," ++
    show (exposure r)

exportJSON :: FilePath -> [ExposureRecord] -> IO ()
exportJSON path [] = writeFile path "[]"
exportJSON path records = do
    let jsonLines = map recordToJSON records
    let contentWithCommas = map (++ ",") (init jsonLines) ++ [last jsonLines]
    let outString = "[\n" ++ unlines contentWithCommas ++ "\n]"
    writeFile path outString

recordToJSON :: ExposureRecord -> String
recordToJSON r =
    "  {\"city\": \"" ++ cityName r ++ "\", \"lat\": " ++ show (latVal r) ++ ", \"lon\": " ++ show (lonVal r) ++ ", \"pm25\": " ++ show (pm25Val r) ++ ", \"state\": \"" ++ stateVal r ++ "\", \"exposure\": " ++ show (exposure r) ++ "}"