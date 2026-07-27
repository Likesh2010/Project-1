module Simulation (
    simulateIncrease
) where

import PollutionModel

simulateIncrease :: Float -> [ExposureRecord] -> [ExposureRecord]
simulateIncrease factor xs = map scaleExposure xs
  where
    scaleExposure x = x { exposure = exposure x * factor }
