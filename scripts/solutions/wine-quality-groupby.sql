SELECT quality, COUNT(*) AS wines FROM df GROUP BY quality ORDER BY quality;
SELECT quality, AVG(alcohol) AS alcohol FROM df GROUP BY quality;
SELECT quality, AVG("volatile acidity" / "fixed acidity") AS acidity_ratio FROM df GROUP BY quality;
