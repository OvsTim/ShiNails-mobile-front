#!/bin/bash

# Android Project Renamer
# Скрипт для переименования Android проекта React Native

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
    echo -e "${GREEN}Android Project Renamer${NC}"
    echo ""
    echo "Использование:"
    echo "  $0 <new_package> <new_projectName> <new_appName> [--no-confirm]"
    echo ""
    echo "Параметры:"
    echo "  new_package        Новый package name (например: com.mycompany.myapp)"
    echo "  new_projectName    Новое название проекта (например: MyApp)"
    echo "  new_appName        Новое отображаемое имя приложения (например: My App)"
    echo "  --no-confirm       Пропустить подтверждение перед изменениями"
    echo ""
    echo "Опции:"
    echo "  --help, -h         Показать эту справку"
    echo ""
    echo "Примеры:"
    echo "  $0 com.example.newapp NewApp 'New Application'"
    echo "  $0 com.mycompany.app MyApp 'My App' --no-confirm"
    echo ""
    echo "Что будет изменено:"
    echo "  ✓ Package name во всех Kotlin и Java файлах"
    echo "  ✓ Структура папок в android/app/src/main/java/"
    echo "  ✓ applicationId и namespace в build.gradle"
    echo "  ✓ projectName в build.gradle (имя APK файлов)"
    echo "  ✓ appName в build.gradle (отображаемое имя)"
    echo "  ✓ rootProject.name в settings.gradle"
    echo "  ✓ getMainComponentName() в MainActivity.kt"
    echo "  ✓ package в AndroidManifest.xml"
    echo "  ✓ name и displayName в app.json"
    echo ""
    echo "Важно:"
    echo "  - Скрипт запускается из корня проекта"
    echo "  - Рекомендуется сделать commit перед запуском"
}

# Функция для определения текущего package name из build.gradle
detect_current_package() {
    local gradle_file="$PROJECT_ROOT/android/app/build.gradle"

    if [ ! -f "$gradle_file" ]; then
        echo -e "${RED}Ошибка: $gradle_file не найден${NC}"
        exit 1
    fi

    # Извлекаем namespace из build.gradle
    local package=$(grep "namespace = " "$gradle_file" | head -1 | sed "s/.*namespace = '\(.*\)'.*/\1/" | tr -d '\r\n ')

    if [ -z "$package" ]; then
        # Если namespace не найден, пробуем applicationId
        package=$(grep "applicationId " "$gradle_file" | head -1 | sed 's/.*applicationId "\(.*\)".*/\1/' | tr -d '\r\n ')
    fi

    if [ -z "$package" ]; then
        echo -e "${RED}Ошибка: Не удалось определить package name из build.gradle${NC}"
        exit 1
    fi

    echo "$package"
}

# Функция для извлечения значения переменной из build.gradle
extract_gradle_var() {
    local var_name="$1"
    local gradle_file="$PROJECT_ROOT/android/app/build.gradle"

    local value=$(grep "^def $var_name = " "$gradle_file" | sed "s/def $var_name = //" | tr -d '"' | tr -d '\r\n')
    echo "$value"
}

# Функция для замены текста в файле
replace_in_file() {
    local file="$1"
    local old="$2"
    local new="$3"

    if [ "$(uname)" == "Darwin" ]; then
        # macOS
        sed -i '' "s|$old|$new|g" "$file"
    else
        # Linux
        sed -i "s|$old|$new|g" "$file"
    fi
}

# Функция для переименования проекта
rename_project() {
    local NEW_PACKAGE="$1"
    local NEW_PROJECT_NAME="$2"
    local NEW_APP_NAME="$3"
    local NO_CONFIRM="$4"

    echo -e "${BLUE}Определение текущих значений...${NC}"

    # Определяем текущие значения
    OLD_PACKAGE=$(detect_current_package)
    OLD_PROJECT_NAME=$(extract_gradle_var "projectName")
    OLD_APP_NAME=$(extract_gradle_var "appName")

    echo -e "\n${CYAN}Текущие значения:${NC}"
    echo -e "  Package:     ${YELLOW}$OLD_PACKAGE${NC}"
    echo -e "  ProjectName: ${YELLOW}$OLD_PROJECT_NAME${NC}"
    echo -e "  AppName:     ${YELLOW}$OLD_APP_NAME${NC}"

    echo -e "\n${CYAN}Новые значения:${NC}"
    echo -e "  Package:     ${GREEN}$NEW_PACKAGE${NC}"
    echo -e "  ProjectName: ${GREEN}$NEW_PROJECT_NAME${NC}"
    echo -e "  AppName:     ${GREEN}$NEW_APP_NAME${NC}"

    # Проверка что значения различаются
    if [ "$OLD_PACKAGE" == "$NEW_PACKAGE" ] && [ "$OLD_PROJECT_NAME" == "$NEW_PROJECT_NAME" ] && [ "$OLD_APP_NAME" == "$NEW_APP_NAME" ]; then
        echo -e "\n${YELLOW}⚠ Новые значения совпадают со старыми. Нечего изменять.${NC}"
        exit 0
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

    # 1. Обновляем android/app/build.gradle
    echo -e "${BLUE}[1/8] Обновление android/app/build.gradle${NC}"
    local build_gradle="$PROJECT_ROOT/android/app/build.gradle"

    replace_in_file "$build_gradle" "def projectName = \"$OLD_PROJECT_NAME\"" "def projectName = \"$NEW_PROJECT_NAME\""
    replace_in_file "$build_gradle" "def appName = \"$OLD_APP_NAME\"" "def appName = \"$NEW_APP_NAME\""
    replace_in_file "$build_gradle" "namespace = '$OLD_PACKAGE'" "namespace = '$NEW_PACKAGE'"
    replace_in_file "$build_gradle" "applicationId \"$OLD_PACKAGE\"" "applicationId \"$NEW_PACKAGE\""

    echo -e "${GREEN}  ✓ build.gradle обновлен${NC}"

    # 2. Обновляем android/settings.gradle
    echo -e "${BLUE}[2/8] Обновление android/settings.gradle${NC}"
    local settings_gradle="$PROJECT_ROOT/android/settings.gradle"

    replace_in_file "$settings_gradle" "rootProject.name = '$OLD_PROJECT_NAME'" "rootProject.name = '$NEW_PROJECT_NAME'"

    echo -e "${GREEN}  ✓ settings.gradle обновлен${NC}"

    # 3. Обновляем android/app/src/main/AndroidManifest.xml
    echo -e "${BLUE}[3/8] Обновление AndroidManifest.xml${NC}"
    local manifest="$PROJECT_ROOT/android/app/src/main/AndroidManifest.xml"

    replace_in_file "$manifest" "package=\"$OLD_PACKAGE\"" "package=\"$NEW_PACKAGE\""

    echo -e "${GREEN}  ✓ AndroidManifest.xml обновлен${NC}"

    # 4. Обновляем все Kotlin и Java файлы (package declaration)
    echo -e "${BLUE}[4/8] Обновление package declaration в Kotlin и Java файлах${NC}"
    local java_dir="$PROJECT_ROOT/android/app/src/main/java"

    find "$java_dir" \( -name "*.kt" -o -name "*.java" \) -type f | while read -r code_file; do
        replace_in_file "$code_file" "package $OLD_PACKAGE" "package $NEW_PACKAGE"
        echo -e "${GREEN}  ✓ $(basename "$code_file")${NC}"
    done

    # 5. Обновляем getMainComponentName() в MainActivity.kt
    echo -e "${BLUE}[5/8] Обновление getMainComponentName() в MainActivity.kt${NC}"
    local main_activity=$(find "$java_dir" -name "MainActivity.kt" -type f | head -1)

    if [ -n "$main_activity" ]; then
        replace_in_file "$main_activity" "override fun getMainComponentName(): String = \"$OLD_PROJECT_NAME\"" "override fun getMainComponentName(): String = \"$NEW_PROJECT_NAME\""
        echo -e "${GREEN}  ✓ MainActivity.kt обновлен${NC}"
    else
        echo -e "${YELLOW}  ⚠ MainActivity.kt не найден${NC}"
    fi

    # 6. Обновляем app.json
    echo -e "${BLUE}[6/8] Обновление app.json${NC}"
    local app_json="$PROJECT_ROOT/app.json"

    if [ -f "$app_json" ]; then
        replace_in_file "$app_json" "\"name\": \"$OLD_PROJECT_NAME\"" "\"name\": \"$NEW_PROJECT_NAME\""
        replace_in_file "$app_json" "\"displayName\": \"$OLD_PROJECT_NAME\"" "\"displayName\": \"$NEW_PROJECT_NAME\""
        echo -e "${GREEN}  ✓ app.json обновлен${NC}"
    else
        echo -e "${YELLOW}  ⚠ app.json не найден${NC}"
    fi

    # 7. Переименовываем структуру папок
    echo -e "${BLUE}[7/8] Переименование структуры папок${NC}"

    local old_package_path=$(echo "$OLD_PACKAGE" | tr '.' '/')
    local new_package_path=$(echo "$NEW_PACKAGE" | tr '.' '/')

    local old_dir="$java_dir/$old_package_path"
    local new_dir="$java_dir/$new_package_path"

    if [ "$old_dir" != "$new_dir" ] && [ -d "$old_dir" ]; then
        # Создаем новую структуру папок
        mkdir -p "$(dirname "$new_dir")"

        # Перемещаем файлы
        mv "$old_dir" "$new_dir"

        # Удаляем старую пустую структуру
        local old_root=$(echo "$OLD_PACKAGE" | cut -d'.' -f1)
        local new_root=$(echo "$NEW_PACKAGE" | cut -d'.' -f1)

        if [ "$old_root" != "$new_root" ] && [ -d "$java_dir/$old_root" ]; then
            # Удаляем только если старая корневая папка пустая
            find "$java_dir/$old_root" -type d -empty -delete 2>/dev/null || true
            rmdir "$java_dir/$old_root" 2>/dev/null || true
        fi

        echo -e "${GREEN}  ✓ $old_package_path → $new_package_path${NC}"
    else
        echo -e "${YELLOW}  ⚠ Структура папок не изменилась${NC}"
    fi

    # 8. Очистка Gradle
    echo -e "${BLUE}[8/8] Очистка Gradle кэша${NC}"
    (cd "$PROJECT_ROOT/android" && ./gradlew clean > /dev/null 2>&1) && echo -e "${GREEN}  ✓ Gradle clean выполнен${NC}" || echo -e "${YELLOW}  ⚠ Не удалось выполнить gradle clean${NC}"

    echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✓ Переименование успешно завершено!${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

    echo -e "${CYAN}Следующие шаги:${NC}"
    echo -e "  1. Проверьте изменения: ${YELLOW}git status${NC}"
    echo -e "  2. Переустановите зависимости: ${YELLOW}cd android && ./gradlew clean && cd ..${NC}"
    echo -e "  3. Запустите приложение: ${YELLOW}yarn androidDev${NC}"
    echo -e "  4. Если всё работает, сделайте commit изменений\n"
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
        NEW_PACKAGE="$1"
        NEW_PROJECT_NAME="${2:-}"
        NEW_APP_NAME="${3:-}"
        NO_CONFIRM="false"

        # Проверка на --no-confirm
        if [ "$4" == "--no-confirm" ] || [ "$3" == "--no-confirm" ]; then
            NO_CONFIRM="true"
            if [ "$3" == "--no-confirm" ]; then
                NEW_APP_NAME=""
            fi
        fi

        # Проверка обязательных аргументов
        if [ -z "$NEW_PROJECT_NAME" ] || [ -z "$NEW_APP_NAME" ]; then
            echo -e "${RED}Ошибка: Необходимо указать все три аргумента${NC}\n"
            show_help
            exit 1
        fi

        # Валидация package name
        if [[ ! "$NEW_PACKAGE" =~ ^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$ ]]; then
            echo -e "${RED}Ошибка: Неверный формат package name${NC}"
            echo -e "${YELLOW}Должен быть в формате: com.company.appname${NC}"
            exit 1
        fi

        rename_project "$NEW_PACKAGE" "$NEW_PROJECT_NAME" "$NEW_APP_NAME" "$NO_CONFIRM"
        exit 0
        ;;
esac