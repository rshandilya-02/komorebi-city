# Komorebi · 木漏れ日

*A quiet world beneath the sunlight.*

A browser-based 3D exploration game delivered through AWS cloud infrastructure.

**Live:** [city.toonwarz.com](https://city.toonwarz.com)

## Cloud Architecture

```mermaid
flowchart TD
    U[User Browser] -->|DNS Resolution| D[Hostinger DNS]
    D -. CNAME .-> C[Amazon CloudFront]
    U <-->|HTTPS| C
    A[AWS Certificate Manager] -. TLS .-> C
    C <-->|Cache Miss| S[Amazon S3]
```

## Infrastructure

| Service | Responsibility |
|---|---|
| Amazon S3 | Static assets and origin storage |
| Amazon CloudFront | Global CDN and edge caching |
| AWS ACM | Managed TLS certificate · us-east-1 |
| Hostinger DNS | Custom domain and CNAME records |
| Vite | Optimized production build |

## Deployment

```text
Source Code → Vite Build → S3 → CloudFront → Users
```

- Serverless static hosting without dedicated compute instances.
- Global content delivery through CloudFront edge locations.
- Custom domain with managed TLS certificate.
- DNS validation and CDN cache verification using `nslookup` and `curl`.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

Deploy the contents of `dist/` to the S3 origin.

---

*Built for exploration. Delivered through the cloud.*<img width="959" height="535" alt="image" src="https://github.com/user-attachments/assets/54bae3d5-ecd2-4dbc-a1fc-9abf592e7344" />
<img width="959" height="536" alt="image" src="https://github.com/user-attachments/assets/ca096b11-eb6a-4f1d-9ed5-f2c35cb6455f" />


