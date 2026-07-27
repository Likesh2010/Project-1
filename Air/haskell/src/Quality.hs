module Quality (
    qualityScore,
    completenessScore,
    reportQuality
) where

import DataLoader

qualityScore :: [PollutionRecord] -> Float
qualityScore [] = 0.0
qualityScore records =
    let total = length records
        valid = length [() | PollutionRecord _ (Just _) _ _ _ (Just _) (Just _) <- records]
    in fromIntegral valid / fromIntegral total

completenessScore :: [PollutionRecord] -> Float
completenessScore [] = 0.0
completenessScore records =
    let totalFields = length records * 3
        present =
            sum [count p + count ind + count t |
                PollutionRecord _ p _ _ _ ind t <- records]
    in fromIntegral present / fromIntegral totalFields

count (Just _) = 1
count Nothing  = 0

reportQuality :: [PollutionRecord] -> String
reportQuality records =
    let q = qualityScore records
        c = completenessScore records
    in "Quality: " ++ show q ++ " | Completeness: " ++ show c