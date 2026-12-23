# DFINAXVEST V7 — transaction security and reconciliation

## Implemented internal demo workflow

1. An authenticated customer submits a transfer to another active DFINAXVEST demo account reference.
2. The server checks the available simulated ledger balance and creates a `PENDING` debit record with a unique reference.
3. A six-digit, single-use OTP is generated, stored as a keyed hash, and emailed through Resend. It expires after 10 minutes and is limited to five failed attempts.
4. The customer submits the OTP for final authorization.
5. A serializable database transaction re-checks the OTP, pending transaction, recipient and available demo balance, consumes the OTP, marks the debit completed, creates the matching recipient demo credit, and writes an audit event.
6. The receipt endpoint returns a downloadable text receipt with reference, receipt ID, timestamps and status.

## Required production configuration for demo email OTP

- `AUTH_SECRET`: unique random secret, at least 32 characters.
- `OTP_SECRET`: separate unique random secret, at least 32 characters.
- `RESEND_API_KEY`: valid Resend API key.
- `OTP_FROM_EMAIL`: sender address/domain verified by Resend.

If email delivery is not configured or fails, the pending transfer and OTP records are removed and the API returns an error. OTP values are never returned in the API response.

## Explicit limits

This is a closed-loop simulated ledger. Credits and debits are illustrative database records only. It does not access a bank account, payment provider, card network, deposit, cash withdrawal, settlement system or payment rail. The receipt is not a bank statement, proof of payment or evidence of funds. No PPF Banka API or contractual integration is included.

## Real-provider integration still required

When a duly authorized banking/payment partner is contractually confirmed, a separate integration must be implemented using that provider's official API and sandbox, signed webhook verification, idempotency keys, provider transaction references, settlement/reconciliation reports, dispute handling, refund/reversal handling, operational alerting and independently reviewed security controls. Do not map a local `COMPLETED` demo transaction to a real payment status. Keep real-money operations disabled until legal authorization and technical certification are complete.
