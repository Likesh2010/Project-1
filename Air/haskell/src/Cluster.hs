module Cluster (
    cluster
) where

import PollutionModel

distance :: ExposureRecord -> ExposureRecord -> Float
distance a b =
    sqrt ((latVal a - latVal b)^2 + (lonVal a - lonVal b)^2)

cluster :: [ExposureRecord] -> [[ExposureRecord]]
cluster [] = []
cluster (x:xs) =
    let near = filter (\r -> distance x r < 0.5) xs
        far  = filter (\r -> distance x r >= 0.5) xs
    in (x:near) : cluster far