# No-Crypto Preview (not published)

Branch no-crypto-preview, based on live c7874a3.

The crypto version is kept, not deleted:
- in git history at c7874a3;
- as a full copy outside the repo at /workspace/no-crypto-preview/crypto-archive-c7874a3/.

scripts/no-crypto-transform.py rebuilds the no-crypto pages from that copy.
python3 scripts/no-crypto-transform.py --restore puts the crypto version back.

To bring crypto back: revert this commit, or run --restore.
The old OG images assets/og/*-20261206b.jpg are also kept in the archive and in git history.
