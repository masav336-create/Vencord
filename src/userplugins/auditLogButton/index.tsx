import { GuildStore, SelectedGuildStore, Tooltip } from "@webpack/common";
import definePlugin from "@utils/types";

function AuditLogIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
        </svg>
    );
}

function clickElementByText(text: string, root: ParentNode = document) {
    // Ищем любой кликабельный элемент или текстовый узел с нужным названием в левой части экрана
    const candidates = Array.from(root.querySelectorAll('div, span, button, [role="button"], [role="menuitem"], [role="tab"]')) as HTMLElement[];
    const target = candidates.find(el => {
        const rect = el.getBoundingClientRect();
        // Берем только видимые элементы в левой колонке (x < 350), чтобы не нажать на сообщение в чате
        if (rect.width === 0 || rect.height === 0 || rect.left > 350) return false;
        return el.textContent?.trim() === text;
    });

    if (target) {
        // Кликаем по самому элементу и отправляем полноценное событие мыши для React
        target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
        target.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
        target.click();
        return true;
    }
    return false;
}

function openAuditLogSequence() {
    const guildId = SelectedGuildStore.getGuildId();
    if (!guildId) return;

    const guild = GuildStore.getGuild(guildId);
    if (!guild) return;

    // Шаг 1: Кликаем по названию сервера в левом верхнем углу (например, "yooma.su")
    if (!clickElementByText(guild.name)) return;

    // Шаг 2: Через 100 мс нажимаем "Настройки сервера"
    setTimeout(() => {
        const clickedSettings = clickElementByText("Настройки сервера") || clickElementByText("Server Settings");
        if (!clickedSettings) return;

        // Шаг 3: Еще через 200 мс нажимаем "Журнал аудита"
        setTimeout(() => {
            clickElementByText("Журнал аудита") || clickElementByText("Audit Log");
        }, 200);
    }, 100);
}

export default definePlugin({
    name: "AuditLogButton",
    description: "Добавляет кнопку быстрого открытия Журнала аудита в верхнюю панель канала",
    authors: [{ name: "User", id: 0n }],

    patches: [
        {
            find: "Missing channel in Channel.renderHeaderToolbar",
            replacement: {
                match: /(?<=renderHeaderToolbar"\);let (\i)=\[\];)/,
                replace: "$1.push($self.renderButton());"
            }
        }
    ],

    renderButton() {
        const guildId = SelectedGuildStore.getGuildId();
        if (!guildId) return null;

        return (
            <Tooltip key="audit-log-btn" text="Журнал аудита">
                {props => (
                    <div
                        {...props}
                        role="button"
                        tabIndex={0}
                        aria-label="Журнал аудита"
                        onClick={e => {
                            props.onClick?.(e);
                            openAuditLogSequence();
                        }}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "24px",
                            height: "24px",
                            margin: "0 8px",
                            cursor: "pointer",
                            color: "var(--interactive-normal)"
                        }}
                        onMouseEnter={e => {
                            props.onMouseEnter?.(e);
                            e.currentTarget.style.color = "var(--interactive-hover)";
                        }}
                        onMouseLeave={e => {
                            props.onMouseLeave?.(e);
                            e.currentTarget.style.color = "var(--interactive-normal)";
                        }}
                    >
                        <AuditLogIcon />
                    </div>
                )}
            </Tooltip>
        );
    }
});
