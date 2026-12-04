SELECT COUNT(*) AS missing_hp FROM df WHERE horsepower = '?';
SELECT AVG(CAST(horsepower AS REAL)) AS mean_hp_known FROM df WHERE horsepower <> '?';
SELECT CASE origin WHEN 1 THEN 'USA' WHEN 2 THEN 'Europe' ELSE 'Japan' END AS origin, AVG(mpg) AS mean_mpg
FROM df GROUP BY origin;
SELECT "model year", AVG(mpg) AS mean_mpg FROM df GROUP BY "model year" ORDER BY "model year";
SELECT "car name", mpg FROM df ORDER BY mpg DESC LIMIT 1;
