import pandas as pd

# Task 1: horsepower is text ('?' marks unknown values): convert it to numbers
df['horsepower'] = pd.to_numeric(df['horsepower'], errors='coerce')
missing_hp = df['horsepower'].isna().sum()

# Task 2: fill each gap with the median horsepower of cars with the same number of cylinders
df['horsepower'] = df['horsepower'].fillna(df.groupby('cylinders')['horsepower'].transform('median'))
mean_hp = df['horsepower'].mean()

# Task 3: origin is a code; name it and compare fuel economy
df['origin'] = df['origin'].map({1: 'USA', 2: 'Europe', 3: 'Japan'})
mpg_by_origin = df.groupby('origin')['mpg'].mean()

# Task 4: fuel economy by model year, and the gain from 1970 to 1982
mpg_by_year = df.groupby('model year')['mpg'].mean()
mpg_gain = mpg_by_year.loc[82] - mpg_by_year.loc[70]

# Task 5: what drives fuel economy?
corr_weight_mpg = df['weight'].corr(df['mpg'])
best_car = df.loc[df['mpg'].idxmax(), 'car name']
