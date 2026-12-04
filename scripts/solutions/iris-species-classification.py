import numpy as np
import pandas as pd

FEATURES = ["SepalLengthCm", "SepalWidthCm", "PetalLengthCm", "PetalWidthCm"]
by_species = df.groupby("Species")[FEATURES]

summary = by_species.describe()
cv = by_species.std() / by_species.mean()
means = by_species.mean()
separability = (means.loc["Iris-virginica"] - means.loc["Iris-setosa"]).abs().idxmax()
z_scores = by_species.transform(lambda col: (col - col.mean()) / col.std())
outliers = (z_scores.abs() > 2).sum()
correlation = df[FEATURES].corr()
