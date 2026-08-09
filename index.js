(() => {
    "use strict";

    const KEY = "st_character_pre_intro_v1";

    const all = () => {
        try { return JSON.parse(localStorage.getItem(KEY) || "{}"); }
        catch { return {}; }
    };
    const save = x => localStorage.setItem(KEY, JSON.stringify(x));

    function charKey() {
        try {
            const avatar = window.characters?.[window.this_chid]?.avatar;
            return avatar || window.name2 || "default";
        } catch {
            return window.name2 || "default";
        }
    }

    function getText() {
        return all()[charKey()] || "";
    }

    function setText(text) {
        const x = all();
        x[charKey()] = text || "";
        save(x);
    }

    function enabled() {
        const x = all();
        return x[charKey() + "::enabled"] !== false;
    }

    function setEnabled(v) {
        const x = all();
        x[charKey() + "::enabled"] = !!v;
        save(x);
    }

    function esc(s) {
        return $("<div>").text(s).html().replace(/\n/g, "<br>");
    }

    function makeOverlay() {
        if ($("#cpi_overlay").length) return;
        $("body").append(`
        <div id="cpi_overlay">
          <div id="cpi_box">
            <div id="cpi_title">简介</div>
            <div id="cpi_content"></div>
            <button id="cpi_close" class="menu_button">进入聊天</button>
          </div>
        </div>`);
        $("#cpi_close").on("click", () => $("#cpi_overlay").hide());
        $("#cpi_overlay").on("click", function(e) {
            if (e.target === this) $(this).hide();
        });
    }

    function showIntro(force = false) {
        const text = getText().trim();
        if (!text || (!force && !enabled())) return;
        $("#cpi_title").text(window.name2 || "角色简介");
        $("#cpi_content").html(esc(text));
        $("#cpi_overlay").css("display", "flex");
    }

    function makeSettings() {
        if ($("#cpi_settings").length) return;
        const html = `
        <div id="cpi_settings" class="inline-drawer">
          <div class="inline-drawer-toggle inline-drawer-header">
            <b>角色开场简介</b>
            <div class="inline-drawer-icon fa-solid fa-circle-chevron-down"></div>
          </div>
          <div class="inline-drawer-content">
            <textarea id="cpi_text" class="text_pole" rows="7"
              placeholder="填写显示在角色第一条开场白之前的简介……"></textarea>
            <div class="cpi_row">
              <label><input type="checkbox" id="cpi_enabled"> 进入该角色时自动显示</label>
              <button id="cpi_save" class="menu_button">保存</button>
              <button id="cpi_preview" class="menu_button">预览</button>
              <button id="cpi_clear" class="menu_button">清空</button>
            </div>
            <small>每个角色独立保存，不修改角色卡；数据保存在当前浏览器本地。</small>
          </div>
        </div>`;

        const parent = $("#extensions_settings2").length
            ? $("#extensions_settings2")
            : $("#extensions_settings");

        if (parent.length) parent.append(html);

        $("#cpi_save").on("click", () => {
            setText($("#cpi_text").val());
            setEnabled($("#cpi_enabled").prop("checked"));
            if (typeof toastr !== "undefined") toastr.success("已保存当前角色简介");
        });

        $("#cpi_preview").on("click", () => showIntro(true));

        $("#cpi_clear").on("click", () => {
            $("#cpi_text").val("");
            setText("");
            if (typeof toastr !== "undefined") toastr.success("已清空当前角色简介");
        });
    }

    function refresh() {
        $("#cpi_text").val(getText());
        $("#cpi_enabled").prop("checked", enabled());
    }

    function init() {
        makeOverlay();
        makeSettings();
        refresh();

        let last = charKey();

        setInterval(() => {
            const now = charKey();
            if (now !== last) {
                last = now;
                refresh();
                setTimeout(() => showIntro(false), 500);
            }
        }, 1000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();