import streamlit as st
import pandas as pd
from datetime import datetime, date
from db import (
    init_db, get_expenses, add_expense, get_categories, get_stats
)
from utils import format_inr, category_colors

st.set_page_config(page_title="Expense Tracker", layout="centered")
init_db()

st.title("💸 Expense Tracker")

# --- Sidebar: Filters ---
with st.sidebar:
    st.header("Filters")
    categories = get_categories()
    selected_category = st.selectbox("Category", ["All"] + categories)
    sort_order = st.radio("Sort by date", ["Newest first", "Oldest first"])
    st.markdown("---")
    st.info("Add and track your expenses easily!")

# --- Main: Add Expense Form ---
with st.form("expense_form", clear_on_submit=True):
    st.subheader("Add Expense")
    col1, col2 = st.columns(2)
    with col1:
        amount = st.number_input("Amount (₹)", min_value=0.01, step=0.01, format="%.2f")
        category = st.selectbox("Category", categories)
    with col2:
        description = st.text_input("Description")
        expense_date = st.date_input("Date", value=date.today())
    submitted = st.form_submit_button("Add Expense")
    if submitted:
        if not description.strip():
            st.error("Description is required.")
        elif amount <= 0:
            st.error("Amount must be greater than 0.")
        else:
            add_expense(amount, category, description.strip(), expense_date)
            st.success("Expense added!")

# --- Fetch and Filter Expenses ---
expenses = get_expenses(
    category=None if selected_category == "All" else selected_category,
    sort="desc" if sort_order == "Newest first" else "asc"
)
df = pd.DataFrame(expenses)
if not df.empty:
    df["Amount"] = df["amount"].apply(format_inr)
    df["Date"] = pd.to_datetime(df["date"]).dt.strftime("%Y-%m-%d")
    df["Category"] = df["category"].apply(
        lambda c: f'<span style="color:{category_colors().get(c, "#333")};">{c}</span>'
    )
    df["Description"] = df["description"]  # <-- Add this line to match display column
    df_display = df[["Date", "Category", "Description", "Amount"]].copy()
    st.markdown("### Expenses")
    st.write(f"Total: **{format_inr(df['amount'].sum())}**")
    st.write(
        df_display.to_html(escape=False, index=False),
        unsafe_allow_html=True
    )
else:
    st.info("No expenses found. Add your first expense!")

# --- Stats ---
stats = get_stats(
    category=None if selected_category == "All" else selected_category
)
st.markdown("### Statistics")
col1, col2 = st.columns(2)
col1.metric("Total Expenses", format_inr(stats["total"]))
col2.metric("Average Expense", format_inr(stats["average"]))
