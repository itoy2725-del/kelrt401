import mysql from 'mysql2/promise';

// Aiven proje CA sertifikası (public). Dosya okuma yerine gömülü tutulur:
// Next.js production build'inde __dirname .next/server içini gösterdiği için
// dosya tabanlı çözüm build sonrası kırılıyordu.
const AIVEN_CA = `-----BEGIN CERTIFICATE-----
MIIERDCCAqygAwIBAgIUYHokSBqAO7SyjP2vwU6MQSJwZo4wDQYJKoZIhvcNAQEM
BQAwOjE4MDYGA1UEAwwvOGM5MzdkMTUtZjg3OC00ZDk0LTgzMTctNzkyZGI5OThm
ZjE3IFByb2plY3QgQ0EwHhcNMjYxMjE5MjA0NzI4WhcNMzYxMjE2MjA0NzI4WjA6
MTgwNgYDVQQDDC84YzkzN2QxNS1mODc4LTRkOTQtODMxNy03OTJkYjk5OGZmMTcg
UHJvamVjdCBDQTCCAaIwDQYJKoZIhvcNAQEBBQADggGPADCCAYoCggGBANGQVXVl
MmLCFydeFwX/w9IwpSh4FJ61q2Cz0lVJJjiGAkawFuCylYKhZn0z13pix9PosC/R
jlGdJ18cZLEtyTb+n+yqFkWX5nXLzhURRb2ekohfjGfo7CHx5h/IPtDmVeKTGlLn
qQDrB+bcX4vyprKgtSC4Uehpkmbcryh6Vh1z4fA+qAMZEmlq6GmRnnKDhCTKfKmO
yHgHq1uBy5jZ7OOSs9fXqpWw+W7wEzkLQ2HYMLysYMJBOnQuHuBEpZJKKToWkPXN
370oB8hlwaE5RiOlaS++CLmW05MU2gNtQ4Dc+aal+may85WyqV0GitxrWJDdafiA
3GbjJvJWvXI8Da+utsm/kXokno77xF//9w8MX6oETNQQprDWgYf8PVNUsdhzzgOR
fScd59t8ZoQfKhEQ+/KZxrQabCpHDmmDH+u2uJow3jecOw47c8WrogUT5inRsqO9
7hOCJ67eh7ujK34bBG5aPJLwPWuwRqspVUHoUg2TiEqSuS0ERYkkIIu8nQIDAQAB
o0IwQDAdBgNVHQ4EFgQU1HlMwk4/zklV5fJATEl93aoOYzwwEgYDVR0TAQH/BAgw
BgEB/wIBADALBgNVHQ8EBAMCAQYwDQYJKoZIhvcNAQEMBQADggGBAHrpg2fZvzTR
tPGqqOnaHyWIfTQrgpdydHSwZcMJlmG1DBYfIgr1Uzr0dMBZdlNlRwMVmJGVlu+k
YJitsxCJfSTA2j8LS2xknwoniPk4kzaCtngDcOd6zCT/yNrtFfO6V/Gct78qL9TY
kOcPZBv+8u/kicvI1wayt62Vbi+tCcV8noWmT6P4AFisv0yL1Ug9HRgXkrQ0Y2GH
4DsSM1SgGnBQJM7yuRGtpJ19p1yjGI7yE3phljOV1JxLeL/FR4WDb/nWAHwcQzeQ
Jx0Yxcz3o27WPorTLwKHYrIeNkOrZM2LIT7EIvHZX76kiO1r3X1Dlh3aIzw+NwpT
3CFBNiHrxGaa4uWQquLKagN+lKEQs5E7hh34UZw4XYfpBSangIBdUhNX8e/hR842
BMk9Q6tZFEf07WIqwik902mgG8CeyYBNc7LR0A3IcEztVi+JOKUDeJutMGJlOjDI
aGhx0+ffZvWEmdb6YQn7W4AQKAeRGNhws8/YTXqq4SslyRgu0UQ1Qg==
-----END CERTIFICATE-----`;

const pool = mysql.createPool({
  host:     process.env.DATABASE_HOST || 'mysql-161f9b37-hieubruckner-ead7.l.aivencloud.com',
  user:     process.env.DATABASE_USER || 'avnadmin',
  password: process.env.DATABASE_PASSWORD || 'AVNS_G8jVQTyyTxntSf9A11m',
  database: process.env.DATABASE_NAME || 'defaultdb',
  port:     Number(process.env.DATABASE_PORT) || 24040,
  ssl:      process.env.DATABASE_SSL_CA ? { ca: process.env.DATABASE_SSL_CA } : { ca: AIVEN_CA },
  waitForConnections: true,
  connectionLimit: 3, // Serverless instance başına 3 bağlantı (limit aşımını ve şişmeyi önler)
  queueLimit: 0,
  enableKeepAlive: true, // TCP Keep-Alive'ı etkinleştir
  keepAliveInitialDelay: 10000, // 10 saniye sonra keep-alive paketleri gönder
  idleTimeout: 30000, // 30 saniye boyunca kullanılmayan boş bağlantıları havuzdan temizle (zombie connection önleme)
});

export default pool;
