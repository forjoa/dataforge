SELECT AVG(100.0 * tip / total_bill) AS mean_tip_pct FROM df;
SELECT day, AVG(100.0 * tip / total_bill) AS tip_pct FROM df GROUP BY day;
SELECT time, AVG(total_bill) AS mean_bill FROM df GROUP BY time;
SELECT day,
  AVG(CASE WHEN smoker = 'No' THEN 100.0 * tip / total_bill END) AS non_smokers,
  AVG(CASE WHEN smoker = 'Yes' THEN 100.0 * tip / total_bill END) AS smokers
FROM df GROUP BY day;
