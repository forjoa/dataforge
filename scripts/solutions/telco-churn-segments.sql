SELECT COUNT(*) AS blank_total, MAX(tenure) AS max_tenure FROM df WHERE TRIM(TotalCharges) = '';
SELECT 100.0 * AVG(Churn = 'Yes') AS churn_rate FROM df;
SELECT Contract, 100.0 * AVG(Churn = 'Yes') AS churn_rate FROM df GROUP BY Contract;
SELECT CASE WHEN tenure <= 12 THEN '0-12' WHEN tenure <= 24 THEN '13-24' WHEN tenure <= 48 THEN '25-48' ELSE '49-72' END AS tenure_band,
  100.0 * AVG(Churn = 'Yes') AS churn_rate
FROM df GROUP BY tenure_band ORDER BY MIN(tenure);
SELECT SUM(MonthlyCharges) AS revenue_lost FROM df WHERE Churn = 'Yes';
