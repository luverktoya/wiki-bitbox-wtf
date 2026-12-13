# Выкладка

Пуш в `main` запускает `.github/workflows/deploy.yml`: сборка, проверка и отправка архива на сервер по ssh.

На сервере (`place.nya.pub`):

- `deploy-static` лежит в `/usr/local/bin`, принимает архив и кладёт его в `/srv/wiki.bitbox.wtf/releases/<время>`, затем переключает `current`. Хранится 5 последних релизов, откат: `ln -sfn <релиз> /srv/wiki.bitbox.wtf/current`.
- Пользователь `deploy-wiki` входит только по ключу из секрета `DEPLOY_KEY` и может выполнить только `deploy-static`.
- `nginx.conf` ложится в `/etc/nginx/sites-enabled/static-sites.conf`, `static-site.conf` в `/etc/nginx/snippets/`. Сайты отдаются по http на 80 порту, https снаружи держит защита mitelis.
