# КТ 4. Полный DevOps-цикл

Итог объединяет контейнеризацию Node.js, CI/CD, метрики Prometheus, Grafana и развёртывание через Ansible. GET / возвращает `DevOps Final Project`, GET /health — `{"status":"ok"}`, GET /metrics — стандартные метрики процесса и счётчик http_requests_total. Счётчик увеличивается после завершения ответа и размечается методом, маршрутом и статусом.

## 1. Локальный запуск и мониторинг

Скопируйте .env.example в .env и задайте GRAFANA_ADMIN_PASSWORD. Освободите порт 3000 после КТ 2 или КТ 3. Запустите:

```bash
docker compose up -d
docker compose ps
curl http://localhost:3000/
curl http://localhost:3000/health
curl http://localhost:3000/metrics
```

Откройте http://localhost:9090/targets и найдите app со статусом UP. Prometheus обращается к app:3000 по сети Compose. Откройте http://localhost:3001, войдите как admin с паролем из .env и выберите дашборд **DevOps Final**. Источник Prometheus создаётся автоматически. Несколько раз вызовите корневой маршрут и /health, дождитесь очередного сбора метрик и обновите дашборд. На защите покажите три ответа приложения, Targets и Grafana.

Тесты приложения можно прогнать без Docker командами `npm ci`, `npm run lint` и `npm test`. Интеграционная проверка PostgreSQL в CI включается автоматически.

## Настройка GitHub

Нужен отдельный репозиторий с именем **devops-final**. Добавьте в его корень файлы из этой папки, включая скрытую папку .github. Пример для Git Bash, где LOGIN — ваш логин, а удалённый репозиторий создан пустым:

```bash
git init -b main
git add .
git commit -m "Initialize devops-final"
git remote add origin https://github.com/LOGIN/devops-final.git
git push -u origin main
git switch -c develop
git push -u origin develop
```

После первого CI включите правило защиты main. Требуйте PR и успешные проверки **lint** и **test**. Job build-and-push появляется после merge, поэтому делать его обязательной проверкой для PR нельзя. Если настройка защиты недоступна на вашем тарифе для приватного репозитория, проверьте доступные правила вашего аккаунта. [Публикация Docker-образов в GitHub Actions](https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images)

Создайте ветку `git switch -c feature/kt4` из develop. Внесите небольшое изменение, например добавьте описание проверки, сделайте commit и push. Откройте PR в develop и дождитесь lint и test. Слейте его, затем откройте PR develop → main. После merge проверьте push-run на main: там появится build-and-push. На вкладке Packages откройте ghcr.io/LOGIN/devops-final и проверьте наличие latest и тега с полным SHA коммита.

## 3. Развернуть через Ansible

Выполняйте на чистой Ubuntu или Debian с systemd и доступом sudo. Установите Ansible в Linux, затем в папке проекта запустите:

```bash
ansible-galaxy collection install -r requirements.yml
ansible-playbook -i localhost, deploy.yml --syntax-check
ansible-playbook -i localhost, deploy.yml -K
ansible-playbook -i localhost, deploy.yml -K
sudo docker compose --project-directory /opt/devops-final ps
```

Если ручной Compose-стек запущен на той же машине, остановите его командой `docker compose down` перед выполнением плейбука. Плейбук при необходимости ставит Docker, запускает службу, копирует файлы в /opt/devops-final и приводит Compose к состоянию running. Пароль Grafana создаётся один раз в /opt/devops-final/.env и сохраняется между запусками. При первом запуске ожидаются изменения. При втором с тем же кодом и запущенным стеком ожидается `changed=0`. Покажите оба PLAY RECAP и список сервисов. [Модуль Docker Compose для Ansible](https://docs.ansible.com/projects/ansible/latest/collections/community/docker/docker_compose_v2_module.html)

## Запуски CI

Результаты проверок lint, test и build-and-push доступны на [вкладке Actions](https://github.com/alexandrnix1/devops-final/actions).

[Прогон на Ubuntu](https://github.com/alexandrnix1/devops-final/actions/runs/46934566707/job/143652529254) подтверждает доступ к трём маршрутам, сбор метрик Prometheus, источник данных Grafana и два запуска Ansible. Повторный запуск дал changed=0 и failed=0.
