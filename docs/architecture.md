# Architecture

The application is a React SPA and Express REST API backed by PostgreSQL.

All inventory-changing operations begin a transaction, lock the event row with `SELECT FOR UPDATE`, expire overdue holds, and calculate availability from source hold and booking records.
