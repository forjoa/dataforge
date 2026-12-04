SELECT Pclass, AVG(Survived) AS survival_rate FROM df GROUP BY Pclass ORDER BY Pclass;
SELECT Sex, AVG(Survived) AS survival_rate FROM df GROUP BY Sex;
SELECT Survived, AVG(Age) AS avg_age FROM df GROUP BY Survived;
SELECT Embarked, AVG(Survived) AS survival_rate FROM df WHERE Embarked IS NOT NULL GROUP BY Embarked;
