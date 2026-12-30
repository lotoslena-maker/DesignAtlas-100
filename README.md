# DesignAtlas 100

Двомовна статична бібліотека інтерактивних вебінтерфейсів. Реєстр містить 100 кандидатів. Прийнято 0. Для приймання потрібні окрема рецензія, підтвердження прав і рішення власника.

## Локальний запуск

```sh
python3 scripts/validate_catalog.py
python3 -m http.server 8000 --bind 127.0.0.1
```

- [Каталог](http://127.0.0.1:8000/index.html) має пошук, фільтри, обране, дві мови та дві теми.
- [041 Intelligence Dashboard](http://127.0.0.1:8000/demo.html?id=041) демонструє вигадані дані бібліотеки. Виберіть показник і місяць.
- [Compare Studio](http://127.0.0.1:8000/demo.html?id=041&compare=011) показує два незалежні демо у sandbox. Перевірте ширини 390 і 768 або автоматичний розмір. Підказки схожих композицій обчислено за 4 950 парами знімків. Повторне натискання знімає вибір.
- [Редактор](http://127.0.0.1:8000/demo.html?id=004) змінює акцент, шрифт заголовків і масштаб тексту першої роботи. Розгорніть панель під перемикачами ширини. HTML зберігається локально з CSS і JavaScript. Перевіряйте контраст після редагування. Права на поширення ще не погоджено.
- [Додати дизайн](http://127.0.0.1:8000/contribute.html) створює локальну чернетку metadata.json. Подальші дії описано в [CONTRIBUTING.md](CONTRIBUTING.md).

Для завантаження реєстру потрібен HTTP. Сторонні скрипти не можна запускати до рецензії. Окремий файл HTML виконує активний код поза sandbox.

## Розроблення й рецензування

```sh
python3 scripts/build_catalog.py
python3 scripts/validate_catalog.py
python3 -m unittest discover -s tests -v
node tests/test_nordic.mjs
node tests/history.cjs
node tests/studio_bundle.cjs
python3 scripts/collection/check.py
python3 scripts/review_similarity.py
python3 scripts/review_queue.py --draft 041
```

- [Останній огляд і наступні завдання](docs/RESUME.md)
- [План і стан спринтів](ROADMAP.md) · [специфікація](PROJECT_SPEC.md) · [критерії](QUALITY_STANDARD.md)
- [Перевірки Chromium та axe](docs/sprints/S13/RED_TEAM.md) · [рецензування](docs/sprints/S13/REVIEW.md)
- [Експорт і обмеження](docs/sprints/S12/EDITOR.md) · [джерела модулів](scripts/collection/README.md)
- [DesignScout AI](docs/sprints/S14/REPORT.md) аналізує нотатки та структурні ознаки дозволених публічних сторінок. Для зіставлення використовується локальний TF-IDF. Ідеї пропонуються за правилами.
- [Двотижневий процес](docs/sprints/S15/REPORT.md) запускається вручну. Вбудованого розкладу й автоматичної публікації немає.
