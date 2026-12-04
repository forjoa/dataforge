import pandas as pd

# Task 1: TotalCharges is text; blanks are brand-new customers (tenure 0) who have not been billed yet
df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')
blank_total = df['TotalCharges'].isna().sum()
df['TotalCharges'] = df['TotalCharges'].fillna(0)

# Task 2: overall churn rate (as a percentage)
churn_rate = (df['Churn'] == 'Yes').mean() * 100

# Task 3: churn rate per contract type
churn_by_contract = df.groupby('Contract')['Churn'].apply(lambda s: (s == 'Yes').mean() * 100)

# Task 4: churn rate per tenure band
df['tenure_band'] = pd.cut(df['tenure'], bins=[-1, 12, 24, 48, 72], labels=['0-12', '13-24', '25-48', '49-72'])
churn_by_tenure = df.groupby('tenure_band', observed=True)['Churn'].apply(lambda s: (s == 'Yes').mean() * 100)

# Task 5: monthly revenue that left with churned customers
revenue_lost = df.loc[df['Churn'] == 'Yes', 'MonthlyCharges'].sum()
