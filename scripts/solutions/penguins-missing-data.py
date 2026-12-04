import pandas as pd

missing_counts = df.isna().sum().sort_values(ascending=False)
complete = df.dropna()
species_by_island = pd.crosstab(df["species"], df["island"])
mass_by_species = df.groupby("species")["body_mass_g"].mean()
mass_by_species_sex = df.groupby(["species", "sex"])["body_mass_g"].mean()
overall_corr = df["bill_length_mm"].corr(df["bill_depth_mm"])
corr_by_species = df.groupby("species").apply(lambda g: g["bill_length_mm"].corr(g["bill_depth_mm"]))
