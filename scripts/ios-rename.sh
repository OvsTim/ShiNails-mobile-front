#!/bin/bash

# iOS Project Renamer Wrapper
# Wrapper для rename.swift из https://github.com/tadija/xcode-project-renamer

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
RENAME_SCRIPT="$SCRIPT_DIR/rename.swift"
REMOTE_URL="https://raw.githubusercontent.com/tadija/xcode-project-renamer/master/Sources/main.swift"

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Функция вывода справки
show_help() {
    echo -e "${GREEN}iOS Project Renamer${NC}"
    echo ""
    echo "Использование:"
    echo "  $0 <new_name> <new_bundle_base> <new_display_name> [--no-confirm]"
    echo ""
    echo "Параметры:"
    echo "  new_name            Новое название проекта (например: MyApp)"
    echo "  new_bundle_base     Новый базовый Bundle ID (например: com.company.myapp)"
    echo "  new_display_name    Новое отображаемое имя (например: 'My Application')"
    echo "  --no-confirm        Пропустить подтверждение перед изменениями"
    echo ""
    echo "Опции:"
    echo "  --help, -h          Показать эту справку"
    echo "  --update, -u        Обновить rename.swift до последней версии"
    echo "  --check, -c         Проверить наличие обновлений"
    echo ""
    echo "Примеры:"
    echo "  $0 MyApp com.company.myapp 'My Application'"
    echo "  $0 NewApp com.example.newapp 'New App' --no-confirm"
    echo ""
    echo "Что будет изменено:"
    echo "  ✓ Структура проекта через rename.swift"
    echo "  ✓ Bundle ID во всех конфигурациях (Dev/Stg/Prod)"
    echo "  ✓ Display Name во всех конфигурациях"
    echo ""
    echo "Важно:"
    echo "  - Скрипт запускается из корня React Native проекта"
    echo "  - Рекомендуется сделать commit перед запуском"
    echo ""
    echo "Подробнее: https://github.com/tadija/xcode-project-renamer"
}

# Функция проверки наличия rename.swift
check_script_exists() {
    if [ ! -f "$RENAME_SCRIPT" ]; then
        echo -e "${RED}Ошибка: rename.swift не найден в $SCRIPT_DIR${NC}"
        echo -e "${YELLOW}Загрузка rename.swift...${NC}"
        download_script
    fi
}

# Функция загрузки скрипта
download_script() {
    echo -e "${BLUE}Загрузка rename.swift из $REMOTE_URL${NC}"
    if curl -fsSL "$REMOTE_URL" -o "$RENAME_SCRIPT"; then
        chmod +x "$RENAME_SCRIPT"
        echo -e "${GREEN}✓ rename.swift успешно загружен${NC}"
    else
        echo -e "${RED}✗ Ошибка загрузки rename.swift${NC}"
        exit 1
    fi
}

# Функция проверки обновлений
check_updates() {
    check_script_exists

    echo -e "${BLUE}Проверка обновлений rename.swift...${NC}"

    # Загружаем удаленную версию во временный файл
    TEMP_FILE=$(mktemp)
    if curl -fsSL "$REMOTE_URL" -o "$TEMP_FILE"; then
        # Сравниваем контрольные суммы
        LOCAL_HASH=$(shasum -a 256 "$RENAME_SCRIPT" | awk '{print $1}')
        REMOTE_HASH=$(shasum -a 256 "$TEMP_FILE" | awk '{print $1}')

        rm "$TEMP_FILE"

        if [ "$LOCAL_HASH" = "$REMOTE_HASH" ]; then
            echo -e "${GREEN}✓ У вас установлена последняя версия rename.swift${NC}"
            return 0
        else
            echo -e "${YELLOW}⚠ Доступна новая версия rename.swift${NC}"
            echo -e "${YELLOW}  Запустите: $0 --update для обновления${NC}"
            return 1
        fi
    else
        echo -e "${RED}✗ Ошибка проверки обновлений${NC}"
        return 1
    fi
}

# Функция обновления скрипта
update_script() {
    echo -e "${BLUE}Обновление rename.swift...${NC}"

    # Бэкап старой версии
    if [ -f "$RENAME_SCRIPT" ]; then
        cp "$RENAME_SCRIPT" "$RENAME_SCRIPT.backup"
        echo -e "${BLUE}Создан бэкап: $RENAME_SCRIPT.backup${NC}"
    fi

    download_script

    # Удаляем бэкап если обновление прошло успешно
    if [ -f "$RENAME_SCRIPT.backup" ]; then
        rm "$RENAME_SCRIPT.backup"
    fi
}

# Функция для автоопределения старого имени проекта
detect_old_project_name() {
    local ios_path="$PROJECT_ROOT/ios"

    if [ ! -d "$ios_path" ]; then
        echo -e "${RED}Ошибка: Папка ios не найдена в $PROJECT_ROOT${NC}"
        exit 1
    fi

    # Ищем .xcodeproj файл
    local xcodeproj=$(find "$ios_path" -maxdepth 1 -name "*.xcodeproj" -type d | head -1)

    if [ -z "$xcodeproj" ]; then
        echo -e "${RED}Ошибка: .xcodeproj файл не найден в $ios_path${NC}"
        exit 1
    fi

    # Извлекаем имя проекта из названия .xcodeproj
    local project_name=$(basename "$xcodeproj" .xcodeproj)
    echo "$project_name"
}

# Функция для извлечения старого Bundle ID из project.pbxproj
detect_old_bundle_id() {
    local old_name="$1"
    local pbxproj="$PROJECT_ROOT/ios/${old_name}.xcodeproj/project.pbxproj"

    if [ ! -f "$pbxproj" ]; then
        echo ""
        return
    fi

    # Ищем PRODUCT_BUNDLE_IDENTIFIER для Prod конфигурации (без суффиксов .dev/.stg)
    # Ищем строки где bundle id заканчивается на "; без .dev или .stg перед закрывающей кавычкой
    local bundle_id=$(grep 'PRODUCT_BUNDLE_IDENTIFIER' "$pbxproj" | grep -v '\.dev"' | grep -v '\.stg"' | head -1 | sed 's/.*PRODUCT_BUNDLE_IDENTIFIER = "\(.*\)";.*/\1/')

    # Заменяем $(PRODUCT_NAME:rfc1034identifier) на lowercase имя проекта
    local old_name_lower=$(echo "$old_name" | tr '[:upper:]' '[:lower:]')
    bundle_id=$(echo "$bundle_id" | sed 's/\$(PRODUCT_NAME:rfc1034identifier)/'"$old_name_lower"'/g')

    echo "$bundle_id"
}

# Функция для замены текста в файле (macOS совместимая)
replace_in_file() {
    local file="$1"
    local old="$2"
    local new="$3"

    if [ "$(uname)" == "Darwin" ]; then
        sed -i '' "s|${old}|${new}|g" "$file"
    else
        sed -i "s|${old}|${new}|g" "$file"
    fi
}

# Функция переименования проекта
rename_project() {
    local NEW_NAME="$1"
    local NEW_BUNDLE_BASE="$2"
    local NEW_DISPLAY_NAME="$3"
    local NO_CONFIRM="$4"

    check_script_exists

    echo -e "${BLUE}Определение текущих значений...${NC}"

    # Автоопределение старого имени проекта
    OLD_NAME=$(detect_old_project_name)
    OLD_BUNDLE_ID=$(detect_old_bundle_id "$OLD_NAME")

    echo -e "\n${CYAN}Текущие значения:${NC}"
    echo -e "  Project Name:  ${YELLOW}$OLD_NAME${NC}"
    echo -e "  Bundle ID:     ${YELLOW}$OLD_BUNDLE_ID${NC}"

    echo -e "\n${CYAN}Новые значения:${NC}"
    echo -e "  Project Name:  ${GREEN}$NEW_NAME${NC}"
    echo -e "  Bundle Base:   ${GREEN}$NEW_BUNDLE_BASE${NC}"
    echo -e "  Display Name:  ${GREEN}$NEW_DISPLAY_NAME${NC}"
    echo -e "\n${CYAN}Bundle ID структура:${NC}"
    echo -e "  Dev:  ${GREEN}${NEW_BUNDLE_BASE}.dev${NC}"
    echo -e "  Stg:  ${GREEN}${NEW_BUNDLE_BASE}.stg${NC}"
    echo -e "  Prod: ${GREEN}${NEW_BUNDLE_BASE}${NC}"

    # Проверка что значения различаются
    if [ "$OLD_NAME" == "$NEW_NAME" ]; then
        echo -e "\n${YELLOW}⚠ Новое имя совпадает со старым. Будут обновлены только Bundle ID и Display Name.${NC}"
    fi

    # Запрос подтверждения
    if [ "$NO_CONFIRM" != "true" ]; then
        echo -e "\n${YELLOW}⚠ Это действие изменит множество файлов в проекте!${NC}"
        read -p "Продолжить? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            echo -e "${RED}Отменено${NC}"
            exit 1
        fi
    fi

    echo -e "\n${GREEN}Начинаем переименование...${NC}\n"

    # Шаг 1: Запуск rename.swift (если имя изменилось)
    if [ "$OLD_NAME" != "$NEW_NAME" ]; then
        echo -e "${BLUE}[1/2] Запуск rename.swift для переименования проекта${NC}"

        cd "$PROJECT_ROOT/ios"

        if [ ! -d "${OLD_NAME}.xcodeproj" ]; then
            echo -e "${RED}Ошибка: ${OLD_NAME}.xcodeproj не найден${NC}"
            exit 1
        fi

        "$RENAME_SCRIPT" "$OLD_NAME" "$NEW_NAME"
        echo -e "${GREEN}  ✓ Проект переименован${NC}\n"
    else
        echo -e "${BLUE}[1/2] Пропуск переименования (имя не изменилось)${NC}\n"
    fi

    # Шаг 2: Обновление Bundle ID и Display Name в project.pbxproj
    echo -e "${BLUE}[2/2] Обновление Bundle ID и Display Name${NC}"

    local pbxproj="$PROJECT_ROOT/ios/${NEW_NAME}.xcodeproj/project.pbxproj"

    if [ ! -f "$pbxproj" ]; then
        echo -e "${RED}Ошибка: $pbxproj не найден${NC}"
        exit 1
    fi

    # Определяем последнюю часть нового bundle ID
    local bundle_last_part=$(echo "$NEW_BUNDLE_BASE" | awk -F. '{print $NF}')

    # Проверяем, совпадает ли последняя часть bundle ID с новым именем проекта (lowercase)
    local new_name_lower=$(echo "$NEW_NAME" | tr '[:upper:]' '[:lower:]')
    local use_variable="false"

    if [ "$bundle_last_part" == "$new_name_lower" ]; then
        use_variable="true"
        # Вычисляем базовую часть bundle ID без последнего компонента
        local bundle_base_prefix=$(echo "$NEW_BUNDLE_BASE" | sed 's/\.[^.]*$//')
    fi

    # Извлекаем старую базовую часть Bundle ID из текущих значений в pbxproj (с переменной)
    local old_bundle_pattern=$(grep 'PRODUCT_BUNDLE_IDENTIFIER' "$pbxproj" | grep -v '\.dev"' | grep -v '\.stg"' | head -1 | sed 's/.*PRODUCT_BUNDLE_IDENTIFIER = "\(.*\)";.*/\1/')

    # Если нашли паттерн с переменной, извлекаем базовую часть
    if [[ "$old_bundle_pattern" == *'$(PRODUCT_NAME:rfc1034identifier)'* ]]; then
        # Убираем переменную, чтобы получить базовую часть
        local old_bundle_base_from_var=$(echo "$old_bundle_pattern" | sed 's/\.\$(PRODUCT_NAME:rfc1034identifier)$//')
    else
        # Если переменной нет, используем вычисленное значение
        local old_bundle_base_from_var=$(echo "$OLD_BUNDLE_ID" | sed 's/\.dev$//' | sed 's/\.stg$//')
    fi

    local old_bundle_base_escaped=$(echo "$old_bundle_base_from_var" | sed 's/\./\\./g')

    # Обновляем Bundle ID для всех конфигураций
    # Паттерн для поиска в исходном файле
    local search_pattern='\$(PRODUCT_NAME:rfc1034identifier)'

    if [ "$use_variable" == "true" ]; then
        # Используем $(PRODUCT_NAME:rfc1034identifier) в новом Bundle ID
        # Dev configurations
        if [ "$(uname)" == "Darwin" ]; then
            sed -i '' "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\\.dev\"|PRODUCT_BUNDLE_IDENTIFIER = \"${bundle_base_prefix}.${search_pattern}.dev\"|g" "$pbxproj"
        else
            sed -i "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\\.dev\"|PRODUCT_BUNDLE_IDENTIFIER = \"${bundle_base_prefix}.${search_pattern}.dev\"|g" "$pbxproj"
        fi

        # Stg configurations
        if [ "$(uname)" == "Darwin" ]; then
            sed -i '' "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\\.stg\"|PRODUCT_BUNDLE_IDENTIFIER = \"${bundle_base_prefix}.${search_pattern}.stg\"|g" "$pbxproj"
        else
            sed -i "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\\.stg\"|PRODUCT_BUNDLE_IDENTIFIER = \"${bundle_base_prefix}.${search_pattern}.stg\"|g" "$pbxproj"
        fi

        # Prod configurations
        if [ "$(uname)" == "Darwin" ]; then
            sed -i '' "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\"|PRODUCT_BUNDLE_IDENTIFIER = \"${bundle_base_prefix}.${search_pattern}\"|g" "$pbxproj"
        else
            sed -i "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\"|PRODUCT_BUNDLE_IDENTIFIER = \"${bundle_base_prefix}.${search_pattern}\"|g" "$pbxproj"
        fi
    else
        # Используем хардкод без переменной
        # Dev configurations
        if [ "$(uname)" == "Darwin" ]; then
            sed -i '' "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\\.dev\"|PRODUCT_BUNDLE_IDENTIFIER = \"${NEW_BUNDLE_BASE}.dev\"|g" "$pbxproj"
        else
            sed -i "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\\.dev\"|PRODUCT_BUNDLE_IDENTIFIER = \"${NEW_BUNDLE_BASE}.dev\"|g" "$pbxproj"
        fi

        # Stg configurations
        if [ "$(uname)" == "Darwin" ]; then
            sed -i '' "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\\.stg\"|PRODUCT_BUNDLE_IDENTIFIER = \"${NEW_BUNDLE_BASE}.stg\"|g" "$pbxproj"
        else
            sed -i "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\\.stg\"|PRODUCT_BUNDLE_IDENTIFIER = \"${NEW_BUNDLE_BASE}.stg\"|g" "$pbxproj"
        fi

        # Prod configurations
        if [ "$(uname)" == "Darwin" ]; then
            sed -i '' "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\"|PRODUCT_BUNDLE_IDENTIFIER = \"${NEW_BUNDLE_BASE}\"|g" "$pbxproj"
        else
            sed -i "s|PRODUCT_BUNDLE_IDENTIFIER = \"${old_bundle_base_escaped}\\.${search_pattern}\"|PRODUCT_BUNDLE_IDENTIFIER = \"${NEW_BUNDLE_BASE}\"|g" "$pbxproj"
        fi
    fi

    # Обновляем Display Name для всех конфигураций
    # Определяем текущий Display Name из pbxproj (он может отличаться от OLD_NAME)
    local old_display_name_dev=$(grep 'INFOPLIST_KEY_CFBundleDisplayName.*DEV' "$pbxproj" | head -1 | sed 's/.*INFOPLIST_KEY_CFBundleDisplayName = "\(.*\)";.*/\1/')
    local old_display_name_stg=$(grep 'INFOPLIST_KEY_CFBundleDisplayName.*STG' "$pbxproj" | head -1 | sed 's/.*INFOPLIST_KEY_CFBundleDisplayName = "\(.*\)";.*/\1/')
    local old_display_name_prod=$(grep 'INFOPLIST_KEY_CFBundleDisplayName' "$pbxproj" | grep -v 'DEV' | grep -v 'STG' | head -1 | sed 's/.*INFOPLIST_KEY_CFBundleDisplayName = \(.*\);.*/\1/' | tr -d '"')

    # Заменяем Display Name на новые значения
    if [ -n "$old_display_name_dev" ]; then
        replace_in_file "$pbxproj" "INFOPLIST_KEY_CFBundleDisplayName = \"${old_display_name_dev}\"" "INFOPLIST_KEY_CFBundleDisplayName = \"${NEW_DISPLAY_NAME} DEV\""
    fi

    if [ -n "$old_display_name_stg" ]; then
        replace_in_file "$pbxproj" "INFOPLIST_KEY_CFBundleDisplayName = \"${old_display_name_stg}\"" "INFOPLIST_KEY_CFBundleDisplayName = \"${NEW_DISPLAY_NAME} STG\""
    fi

    if [ -n "$old_display_name_prod" ]; then
        # Prod может быть с кавычками или без
        # Если новое имя содержит пробелы, добавляем кавычки
        if [[ "$NEW_DISPLAY_NAME" =~ [[:space:]] ]]; then
            # Новое имя с пробелами - добавляем кавычки
            replace_in_file "$pbxproj" "INFOPLIST_KEY_CFBundleDisplayName = ${old_display_name_prod};" "INFOPLIST_KEY_CFBundleDisplayName = \"${NEW_DISPLAY_NAME}\";"
            replace_in_file "$pbxproj" "INFOPLIST_KEY_CFBundleDisplayName = \"${old_display_name_prod}\"" "INFOPLIST_KEY_CFBundleDisplayName = \"${NEW_DISPLAY_NAME}\""
        else
            # Новое имя без пробелов - можно без кавычек
            replace_in_file "$pbxproj" "INFOPLIST_KEY_CFBundleDisplayName = ${old_display_name_prod};" "INFOPLIST_KEY_CFBundleDisplayName = ${NEW_DISPLAY_NAME};"
            replace_in_file "$pbxproj" "INFOPLIST_KEY_CFBundleDisplayName = \"${old_display_name_prod}\"" "INFOPLIST_KEY_CFBundleDisplayName = ${NEW_DISPLAY_NAME};"
        fi
    fi

    echo -e "${GREEN}  ✓ Bundle ID обновлен${NC}"
    echo -e "${GREEN}  ✓ Display Name обновлен${NC}"

    echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✓ Переименование успешно завершено!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

    echo -e "${CYAN}Следующие шаги:${NC}"
    echo -e "  1. Проверьте изменения: ${YELLOW}git status${NC}"
    echo -e "  2. Откройте проект в Xcode и проверьте настройки"
    echo -e "  3. Переустановите pods: ${YELLOW}cd ios && pod install && cd ..${NC}"
    echo -e "  4. Запустите приложение: ${YELLOW}yarn iosDev${NC}"
    echo -e "  5. Если всё работает, сделайте commit изменений\n"
}

# Обработка аргументов
case "${1:-}" in
    --help|-h|help)
        show_help
        exit 0
        ;;
    --update|-u|update)
        update_script
        exit 0
        ;;
    --check|-c|check)
        check_updates
        exit 0
        ;;
    "")
        echo -e "${RED}Ошибка: Не указаны аргументы${NC}\n"
        show_help
        exit 1
        ;;
    *)
        NEW_NAME="$1"
        NEW_BUNDLE_BASE="${2:-}"
        NEW_DISPLAY_NAME="${3:-}"
        NO_CONFIRM="false"

        # Проверка на --no-confirm
        if [ "$4" == "--no-confirm" ] || [ "$3" == "--no-confirm" ] || [ "$2" == "--no-confirm" ]; then
            NO_CONFIRM="true"
            if [ "$3" == "--no-confirm" ]; then
                NEW_DISPLAY_NAME=""
            fi
            if [ "$2" == "--no-confirm" ]; then
                NEW_BUNDLE_BASE=""
                NEW_DISPLAY_NAME=""
            fi
        fi

        # Проверка обязательных аргументов
        if [ -z "$NEW_BUNDLE_BASE" ] || [ -z "$NEW_DISPLAY_NAME" ]; then
            echo -e "${RED}Ошибка: Необходимо указать все три аргумента${NC}\n"
            show_help
            exit 1
        fi

        # Валидация Bundle ID
        if [[ ! "$NEW_BUNDLE_BASE" =~ ^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$ ]]; then
            echo -e "${RED}Ошибка: Неверный формат Bundle ID${NC}"
            echo -e "${YELLOW}Должен быть в формате: com.company.appname${NC}"
            exit 1
        fi

        rename_project "$NEW_NAME" "$NEW_BUNDLE_BASE" "$NEW_DISPLAY_NAME" "$NO_CONFIRM"
        exit 0
        ;;
esac