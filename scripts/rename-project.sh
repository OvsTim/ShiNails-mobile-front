#!/bin/bash

# React Native Project Renamer
# Объединенный скрипт для переименования iOS и Android проектов

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Функция вывода справки
show_help() {
    echo -e "${GREEN}React Native Project Renamer${NC}"
    echo ""
    echo "Использование:"
    echo "  $0 <new_name> <new_package> <new_display_name> [--no-confirm]"
    echo ""
    echo "Параметры:"
    echo "  new_name            Новое название проекта (например: MyApp)"
    echo "  new_package         Новый package/bundle ID (например: com.company.myapp)"
    echo "  new_display_name    Новое отображаемое имя (например: 'My Application')"
    echo "  --no-confirm        Пропустить подтверждение перед изменениями"
    echo ""
    echo "Опции:"
    echo "  --help, -h          Показать эту справку"
    echo ""
    echo "Примеры:"
    echo "  $0 MyApp com.company.myapp 'My Application'"
    echo "  $0 NewApp com.example.newapp 'New App' --no-confirm"
    echo ""
    echo "Что будет изменено:"
    echo "  ✓ iOS проект (через ios-rename.sh)"
    echo "  ✓ Android проект (через android-rename.sh)"
    echo "  ✓ package.json (поле name)"
    echo ""
    echo "Важно:"
    echo "  - Скрипт запускается из корня React Native проекта"
    echo "  - Рекомендуется сделать commit перед запуском"
}

# Функция обновления package.json
update_package_json() {
    local new_name="$1"
    local package_json="$PROJECT_ROOT/package.json"

    if [ ! -f "$package_json" ]; then
        echo -e "${RED}Ошибка: package.json не найден${NC}"
        exit 1
    fi

    echo -e "${BLUE}[3/3] Обновление package.json${NC}"

    # Обновляем поле name в package.json (используем имя как есть)
    if [ "$(uname)" == "Darwin" ]; then
        sed -i '' "s/\"name\": \".*\"/\"name\": \"${new_name}\"/" "$package_json"
    else
        sed -i "s/\"name\": \".*\"/\"name\": \"${new_name}\"/" "$package_json"
    fi

    echo -e "${GREEN}  ✓ package.json обновлен (name: ${new_name})${NC}"
}

# Основная функция переименования
rename_project() {
    local NEW_NAME="$1"
    local NEW_PACKAGE="$2"
    local NEW_DISPLAY_NAME="$3"
    local NO_CONFIRM="$4"

    echo -e "${CYAN}╔══════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║  React Native Project Renamer            ║${NC}"
    echo -e "${CYAN}╚══════════════════════════════════════════╝${NC}\n"

    echo -e "${CYAN}Новые значения:${NC}"
    echo -e "  Project Name:  ${GREEN}${NEW_NAME}${NC}"
    echo -e "  Package/Bundle: ${GREEN}${NEW_PACKAGE}${NC}"
    echo -e "  Display Name:  ${GREEN}${NEW_DISPLAY_NAME}${NC}"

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

    # Шаг 1: iOS
    echo -e "${BLUE}[1/3] Переименование iOS проекта${NC}"
    if [ "$NO_CONFIRM" == "true" ]; then
        "$SCRIPT_DIR/ios-rename.sh" "$NEW_NAME" "$NEW_PACKAGE" "$NEW_DISPLAY_NAME" --no-confirm
    else
        "$SCRIPT_DIR/ios-rename.sh" "$NEW_NAME" "$NEW_PACKAGE" "$NEW_DISPLAY_NAME" --no-confirm
    fi
    echo ""

    # Шаг 2: Android
    echo -e "${BLUE}[2/3] Переименование Android проекта${NC}"
    if [ "$NO_CONFIRM" == "true" ]; then
        "$SCRIPT_DIR/android-rename.sh" "$NEW_PACKAGE" "$NEW_NAME" "$NEW_DISPLAY_NAME" --no-confirm
    else
        "$SCRIPT_DIR/android-rename.sh" "$NEW_PACKAGE" "$NEW_NAME" "$NEW_DISPLAY_NAME" --no-confirm
    fi
    echo ""

    # Шаг 3: package.json
    update_package_json "$NEW_NAME"

    echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✓ Переименование успешно завершено!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

    echo -e "${CYAN}Следующие шаги:${NC}"
    echo -e "  1. Проверьте изменения: ${YELLOW}git status${NC}"
    echo -e "  2. Переустановите зависимости: ${YELLOW}yarn install${NC}"
    echo -e "  3. Переустановите pods: ${YELLOW}cd ios && pod install && cd ..${NC}"
    echo -e "  4. Запустите приложение: ${YELLOW}yarn iosDev${NC} или ${YELLOW}yarn androidDev${NC}"
    echo -e "  5. Если всё работает, сделайте commit изменений\n"
}

# Обработка аргументов
case "${1:-}" in
    --help|-h|help)
        show_help
        exit 0
        ;;
    "")
        echo -e "${RED}Ошибка: Не указаны аргументы${NC}\n"
        show_help
        exit 1
        ;;
    *)
        NEW_NAME="$1"
        NEW_PACKAGE="${2:-}"
        NEW_DISPLAY_NAME="${3:-}"
        NO_CONFIRM="false"

        # Проверка на --no-confirm
        if [ "$4" == "--no-confirm" ] || [ "$3" == "--no-confirm" ] || [ "$2" == "--no-confirm" ]; then
            NO_CONFIRM="true"
            if [ "$3" == "--no-confirm" ]; then
                NEW_DISPLAY_NAME=""
            fi
            if [ "$2" == "--no-confirm" ]; then
                NEW_PACKAGE=""
                NEW_DISPLAY_NAME=""
            fi
        fi

        # Проверка обязательных аргументов
        if [ -z "$NEW_PACKAGE" ] || [ -z "$NEW_DISPLAY_NAME" ]; then
            echo -e "${RED}Ошибка: Необходимо указать все три аргумента${NC}\n"
            show_help
            exit 1
        fi

        # Валидация Package ID
        if [[ ! "$NEW_PACKAGE" =~ ^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$ ]]; then
            echo -e "${RED}Ошибка: Неверный формат Package/Bundle ID${NC}"
            echo -e "${YELLOW}Должен быть в формате: com.company.appname${NC}"
            exit 1
        fi

        rename_project "$NEW_NAME" "$NEW_PACKAGE" "$NEW_DISPLAY_NAME" "$NO_CONFIRM"
        exit 0
        ;;
esac