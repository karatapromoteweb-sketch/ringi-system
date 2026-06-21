# 本番デプロイ手順

## 前提条件

- Node.js 20.x 以上がインストールされたサーバー（VPS等）
- HTTPS対応（SSL証明書）

## 1. サーバーにファイルを配置

```bash
# リポジトリをサーバーにクローンまたはファイルをアップロード
git clone <your-repo-url> /var/www/ringi-system
cd /var/www/ringi-system
```

## 2. 環境変数を設定

```bash
cp .env.example .env
```

`.env` を編集：

```
JWT_SECRET=<安全なランダム文字列>
DATABASE_PATH=prisma/prod.db
```

JWT_SECRET の生成：
```bash
openssl rand -base64 32
```

## 3. 依存関係をインストール＆ビルド

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run build
```

## 4. 初回のみ：管理者ユーザーを作成

```bash
# seedで初期データ投入（テストデータ含む）
npx tsx prisma/seed.mts

# または、空のDBに管理者だけ作成したい場合は
# npx prisma migrate deploy 後に直接DBに追加
```

## 5. サーバーを起動

```bash
# ポート3000で起動
npm start

# ポートを変更する場合
PORT=8080 npm start
```

## 6. プロセスの永続化（pm2推奨）

```bash
npm install -g pm2

# 起動
pm2 start npm --name "ringi-system" -- start

# 自動起動設定
pm2 startup
pm2 save

# ログ確認
pm2 logs ringi-system

# 再起動
pm2 restart ringi-system
```

## 7. Nginx リバースプロキシ設定（推奨）

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

SSL証明書の取得（Let's Encrypt）：
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 8. アップデート手順

```bash
cd /var/www/ringi-system
git pull
npm install
npx prisma generate
npx prisma migrate deploy
npm run build
pm2 restart ringi-system
```

## パスワード変更

デプロイ後、管理者でログインし「ユーザー管理」画面から各ユーザーのパスワードを変更してください。

## バックアップ

SQLiteのバックアップは、DBファイルをコピーするだけです：

```bash
cp prisma/prod.db prisma/prod.db.backup.$(date +%Y%m%d)
```

cronで自動バックアップ：
```bash
# 毎日AM3時にバックアップ
0 3 * * * cp /var/www/ringi-system/prisma/prod.db /var/backups/ringi-$(date +\%Y\%m\%d).db
```
