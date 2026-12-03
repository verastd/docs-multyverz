---
title: Wallet vault
description: Each user's keys are sealed with AES-256-GCM. Rotate the master key by keeping the old secret until every vault has been re-sealed.
section: operate
order: 2
---

Each user's keys are sealed with AES-256-GCM. The key is derived from a master secret and the user id. The sealed JSON object lives in the private Storage bucket `mvz-wallet-vault`, one object per user.

> [!CAUTION]
> A vault whose sealing secret is gone cannot be recovered. Add a new master key before you remove an old one, and keep the old secret configured until those vaults have been opened again.

## Rotating the master key

Set `MULTYVERZ_VAULT_MASTER_KEY` to the new secret and leave the previous secret in place. Vaults sealed under the older secret still open while that secret is configured. The service-role key is the fallback from before a dedicated key existed, so it counts as an older secret too.

The next time the owner opens the wallet, that vault is re-sealed under the current master key. Remove or rotate an old secret only after the vaults that used it have been re-sealed.

## Omnibus deposits

XRP and WAX deposits go to one shared account per chain and are told apart by the vault's XRPL destination tag or WAX memo.

| Variable | Rule |
| --- | --- |
| `WAX_OMNIBUS_ACCOUNT` | A WAX account that exists on chain and whose keys you hold. A WAX name is 1–12 characters from `a-z`, `1-5`, and dots, and it does not start or end with a dot |
| `XRPL_OMNIBUS_ADDRESS` | An XRPL address you control. It has to pass its checksum |
| `WAX_OMNIBUS_START_BLOCK` | Required. Without it, WAX deposits are not scanned |

There is no default for either account. If a variable is unset, malformed, or the WAX account does not exist on chain, that chain is "not configured": the API returns an empty deposit account, the wallet shows no account or memo, nothing is scanned, and one error naming the variable is logged. The account shown is always the current configuration, not the value stored in a vault when it was created.

WAX memos are 10-digit numbers with no prefix and no leading zero, starting at 5000000001. That range sits above every XRPL destination tag, so a number pasted into the wrong chain's field does not route to anyone. Matching trims surrounding spaces and then requires exactly those digits.

The server scans each account forward from a saved cursor when the wallet is requested, bounded by `MVZ_OMNIBUS_SCAN_BUDGET_MS` per request. The next request resumes. Every deposit is put into exactly one state before the cursor moves past it. A key that was credited to one vault is never credited to a second vault.

Play chips, wallet deposits, and creator earnings are separate ledgers. A property license is not a wallet balance. See [Launch plugins](/docs/plugins/overview) for the grant that lets a property run a paid product.
