import pandas as pd

df = pd.read_csv("../datasets/mental_health.csv")

print(df.columns.tolist())
print(df.head())