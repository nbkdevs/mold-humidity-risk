import unittest
from mold_humidity_risk import assess_mold_risk, calculate_dew_point, size_dehumidifier


class TestMoldHumidityRisk(unittest.TestCase):
    def test_dew_point(self):
        dp = calculate_dew_point(75.0, 60.0)
        self.assertAlmostEqual(dp["dew_point_f"], 60.1, delta=0.3)

    def test_dehumidifier_sizing(self):
        res = size_dehumidifier(1200, "wet", 9.0)
        self.assertTrue(res["estimated"])
        self.assertGreaterEqual(res["recommended_pints_per_day"], 60)

    def test_assess_low_and_high(self):
        low = assess_mold_risk(72.0, 42.0, surface_temp_f=70.0)
        self.assertEqual(low["risk_band"], "Low")
        high = assess_mold_risk(78.0, 76.0, surface_temp_f=68.0, area_sqft=1200, poor_ventilation=True)
        self.assertEqual(high["risk_band"], "High")
        self.assertTrue(high["condensation_risk"])


if __name__ == "__main__":
    unittest.main()
