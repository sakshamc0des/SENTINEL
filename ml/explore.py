import pandas as pd

df = pd.read_csv("creditcard.csv")
print(df.head())
print(df["Amount"].mean())
print(df["Amount"].std())
print(df["Class"].value_counts())