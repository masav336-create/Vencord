import { findByPropsLazy } from "@webpack";
import { SelectedGuildStore, Tooltip } from "@webpack/common";
import definePlugin from "@utils/types";

const GuildSettingsActions = findByPropsLazy("open", "setSection");

function AuditLogIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
        </svg>
    );
}

function openAuditLog() {
    const guildId = SelectedGuildStore.getGuildId();
    if (!guildId) return;

    // 1. Пробуем открыть через выпадающее меню названия сервера
    const headerBtn = document.querySelector('[class*="header_"] [role="button"], header[class*="header_"]') as HTMLElement | null;
    if (headerBtn) {
        headerBtn.click();
        setTimeout(() => {
            const settingsItem = Array.from(document.querySelectorAll('[role="menuitem"]'))
                .find(el => el.textContent?.includes("Настройки сервера") || el.textContent?.includes("Server Settings")) as HTMLElement | undefined;
            if (settingsItem) {
                settingsItem.click();
                setTimeout(() => {
                    const auditTab = Array.from(document.querySelectorAll('[role="tab"]'))
                        .find(el => el.textContent?.trim() === "Журнал аудита" || el.textContent?.trim() === "Audit Log") as HTMLElement | undefined;
                    auditTab?.click();
                }, 150);
            }
        }, 80);
    }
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
                            openAuditLog();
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
