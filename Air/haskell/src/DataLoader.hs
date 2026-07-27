module DataLoader (
    PollutionRecord(..),
    loadCSV
) where

import Text.Read (readMaybe)

-- =========================
-- DATA TYPE
-- =========================

data PollutionRecord = PollutionRecord {
    city :: String,
    pm25 :: Maybe Float,
    lat  :: Float,
    lon  :: Float,
    state :: String,
    industrialFactor :: Maybe Float,
    timeFactor :: Maybe Float
} deriving (Show)

-- =========================
-- STRING SPLIT
-- =========================

splitBy :: Char -> String -> [String]
splitBy _ [] = []
splitBy d s =
    let (x, rest) = break (== d) s
    in x : case rest of
        [] -> []
        (_:xs) -> splitBy d xs

-- =========================
-- SAFE PARSING
-- =========================

safeRead :: String -> Maybe Float
safeRead "" = Nothing
safeRead s = case reads s of
    [(val, "")] -> Just val
    _ -> Nothing

parseLine :: String -> Maybe PollutionRecord
parseLine line =
    case splitBy ',' line of
        (c:latStr:lonStr:expStr:pmStr:st:indStr:tStr:_) ->
            case (safeRead latStr, safeRead lonStr) of
                (Just la, Just lo) ->
                    Just $ PollutionRecord
                        c
                        (safeRead pmStr)
                        la
                        lo
                        st
                        (safeRead indStr)
                        (safeRead tStr)
                _ -> Nothing
        _ -> Nothing

-- =========================
-- LOAD CSV
-- =========================

loadCSV :: FilePath -> IO [PollutionRecord]
loadCSV path = do
    content <- readFile path
    let rows = drop 1 (lines (filter (/= '\r') content))
    let parsed = map parseLine rows
    return [r | Just r <- parsed]