module Statistics (
    meanExposure,
    stddev
) where

import PollutionModel

meanExposure :: [ExposureRecord] -> Float
meanExposure [] = 0.0
meanExposure xs =
    sum (map exposure xs) / fromIntegral (length xs)

variance :: [ExposureRecord] -> Float
variance [] = 0.0
variance xs =
    let m = meanExposure xs
    in sum (map (\x -> (exposure x - m)^2) xs) / fromIntegral (length xs)

stddev :: [ExposureRecord] -> Float
stddev xs = sqrt (variance xs)