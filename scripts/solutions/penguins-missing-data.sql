SELECT SUM(sex IS NULL) AS sex_missing, SUM(body_mass_g IS NULL) AS body_mass_missing FROM df;
SELECT species, island, COUNT(*) AS penguins FROM df GROUP BY species, island;
SELECT species, sex, AVG(body_mass_g) AS mean_mass FROM df WHERE sex IS NOT NULL GROUP BY species, sex;
