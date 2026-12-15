# -*- coding: utf-8 -*-
"""Render the Model Crew plugin workflow diagram (offline, Pillow + CJK font)."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1560, 2060
BG = (247, 248, 250)
INK = (31, 41, 55)
SUB = (90, 100, 114)
LINE = (150, 160, 172)
FONT = "C:/Windows/Fonts/msyh.ttc"
FONTBD = "C:/Windows/Fonts/msyhbd.ttc"

def f(size, bold=False):
    return ImageFont.truetype(FONTBD if bold else FONT, size)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

# palette per stage
C = {
    "lead":   (77, 107, 254),   # blue
    "prep":   (124, 92, 252),   # purple
    "plan":   (14, 165, 178),   # teal
    "exec":   (34, 167, 109),   # green
    "review": (234, 140, 20),   # orange
    "done":   (100, 116, 139),  # slate
    "bad":    (220, 72, 72),    # red
}

def tint(c, a=0.12):
    return tuple(int(c[i] * a + 255 * (1 - a)) for i in range(3))

def rbox(x, y, w, h, color, title, sub=None, radius=14, title_size=23, sub_size=17):
    d.rounded_rectangle([x, y, x + w, y + h], radius=radius, fill=(255, 255, 255),
                        outline=(*color, 255), width=2)
    d.rounded_rectangle([x, y, x + 8, y + h], radius=4, fill=(*color, 255))
    ty = y + 14
    d.text((x + 22, ty), title, font=f(title_size, True), fill=INK)
    if sub:
        for i, ln in enumerate(sub.split("\n")):
            d.text((x + 22, ty + title_size + 8 + i * (sub_size + 5)), ln,
                   font=f(sub_size), fill=SUB)
    return (x, y, w, h)

def diamond(cx, cy, rw, rh, color, label, sub=None):
    pts = [(cx, cy - rh), (cx + rw, cy), (cx, cy + rh), (cx - rw, cy)]
    d.polygon(pts, fill=tint(color, 0.16), outline=(*color, 255))
    d.polygon(pts, outline=(*color, 255))
    # redraw outline width
    for i in range(len(pts)):
        d.line([pts[i], pts[(i + 1) % 4]], fill=(*color, 255), width=2)
    tw = d.textlength(label, font=f(20, True))
    d.text((cx - tw / 2, cy - 22), label, font=f(20, True), fill=INK)
    if sub:
        sw = d.textlength(sub, font=f(15))
        d.text((cx - sw / 2, cy + 4), sub, font=f(15), fill=SUB)

def arrow(x1, y1, x2, y2, color=LINE, label=None, label_side="right", width=2):
    d.line([(x1, y1), (x2, y2)], fill=color, width=width)
    import math
    ang = math.atan2(y2 - y1, x2 - x1)
    al = 11
    for da in (math.radians(150), -math.radians(150)):
        d.line([(x2, y2), (x2 + al * math.cos(ang + da), y2 + al * math.sin(ang + da))],
               fill=color, width=width)
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        if label_side == "right":
            d.text((mx + 8, my - 10), label, font=f(15, True), fill=color)
        else:
            tw = d.textlength(label, font=f(15, True))
            d.text((mx - tw - 8, my - 10), label, font=f(15, True), fill=color)

def elbow(points, color=LINE, label=None, width=2):
    for i in range(len(points) - 1):
        d.line([points[i], points[i + 1]], fill=color, width=width)
    x2, y2 = points[-1]
    x1, y1 = points[-2]
    import math
    ang = math.atan2(y2 - y1, x2 - x1)
    al = 11
    for da in (math.radians(150), -math.radians(150)):
        d.line([(x2, y2), (x2 + al * math.cos(ang + da), y2 + al * math.sin(ang + da))],
               fill=color, width=width)
    if label:
        d.text((points[0][0] + 8, points[0][1] - 22), label, font=f(15, True), fill=color)

# ---- Title ----
d.text((60, 34), "Model Crew 插件工作流程图", font=f(34, True), fill=INK)
d.text((60, 82), "dsh-model-crew v0.4 · 模板规划 → 多模型并行执行（路由回退）→ 审查 → 整合 → 历史/重试", font=f(19), fill=SUB)
d.line([(60, 118), (W - 60, 118)], fill=(225, 228, 233), width=2)

CX = 620          # main spine center-x
MW = 560          # main box width
MX = CX - MW / 2

# N1 lead
rbox(MX, 150, MW, 78, C["lead"], "① 当前会话（Lead / 规划者）",
     "提出总体目标；默认由本会话模型规划，也可指定总指挥模型")
arrow(CX, 228, CX, 262)

# N2 prep group (three cards)
gy = 262
d.rounded_rectangle([MX - 30, gy, MX + MW + 30, gy + 150], radius=16,
                    fill=tint(C["prep"], 0.06), outline=(*C["prep"], 255), width=1)
d.text((MX - 14, gy + 8), "② 准备（插件内完成）", font=f(18, True), fill=C["prep"])
cw = (MW + 20) / 4 - 10
cards = [
    ("模型管理", "crew_models", "URL + API Key\n+ 模型列表"),
    ("能力档案", "crew_profiles", "擅长 / 禁止 / 参考\n绑定模型路由"),
    ("指挥配置", "crew_config", "总指挥 + 审查者\n审查开关 / 轮数"),
    ("计划模板", "crew_plan", "5 套内置模板\napply 一键生成"),
]
for i, (t, tool, s) in enumerate(cards):
    cx0 = MX - 10 + i * (cw + 15)
    d.rounded_rectangle([cx0, gy + 38, cx0 + cw, gy + 138], radius=10,
                        fill=(255, 255, 255), outline=(*C["prep"], 255), width=1)
    d.text((cx0 + 12, gy + 46), t, font=f(18, True), fill=INK)
    d.text((cx0 + 12, gy + 72), tool, font=f(13), fill=C["prep"])
    for j, ln in enumerate(s.split("\n")):
        d.text((cx0 + 12, gy + 92 + j * 19), ln, font=f(14), fill=SUB)
arrow(CX, gy + 150, CX, gy + 184)

# N3 run
ry = gy + 184
rbox(MX, ry, MW, 70, C["lead"], "③ 启动协作  crew_run",
     "autoPlan=true 时由总指挥自动规划；否则使用已制定的计划")
arrow(CX, ry + 70, CX, ry + 104)

# N4 decision autoPlan
dy = ry + 104 + 60
diamond(CX, dy, 250, 60, C["plan"], "autoPlan 且设了总指挥？")
# yes -> commander plan (left), no -> lead plan (right)
arrow(CX - 250, dy, CX - 360, dy, C["plan"], "是", "left")
elbow([(CX - 360, dy), (CX - 360, dy + 92)], C["plan"])
rbox(CX - 540, dy + 92, 360, 76, C["plan"], "总指挥模型规划",
     "spawn 总指挥 → 调用 crew_plan", title_size=20, sub_size=15)
arrow(CX + 250, dy, CX + 360, dy, C["plan"], "否")
elbow([(CX + 360, dy), (CX + 360, dy + 92)], C["plan"])
rbox(CX + 180, dy + 92, 360, 76, C["plan"], "Lead 制定计划",
     "本会话调用 crew_plan", title_size=20, sub_size=15)
# merge to plan node
py = dy + 210
elbow([(CX - 360, dy + 168), (CX - 360, py - 16), (CX, py - 16), (CX, py)], C["plan"])
elbow([(CX + 360, dy + 168), (CX + 360, py - 16), (CX, py - 16)], C["plan"])

# N5 plan DAG
rbox(MX, py, MW, 78, C["plan"], "④ 计划就绪  crew_plan（DAG）",
     "任务 + 指派路由（任务 > 档案 > 继承）+ 依赖 dependsOn")
arrow(CX, py + 78, CX, py + 112)

# N6 dispatch
sy = py + 112
rbox(MX, sy, MW, 70, C["exec"], "⑤ 调度器 dispatch",
     "按依赖图 + 并发上限 maxConcurrency 并行派发")
arrow(CX, sy + 70, CX, sy + 104)

# N7 executors parallel (three model cards)
ey = sy + 104
d.rounded_rectangle([MX - 30, ey, MX + MW + 30, ey + 132], radius=16,
                    fill=tint(C["exec"], 0.06), outline=(*C["exec"], 255), width=1)
d.text((MX - 14, ey + 8), "⑥ 执行器并行（各自模型路由，继承会话 skills）", font=f(17, True), fill=C["exec"])
ex = [("执行器 A", "模型路由 A"), ("执行器 B", "模型路由 B"), ("执行器 C", "模型路由 C")]
cw3 = (MW + 20) / 3 - 10
for i, (t, s) in enumerate(ex):
    cx0 = MX - 10 + i * (cw3 + 15)
    d.rounded_rectangle([cx0, ey + 40, cx0 + cw3, ey + 120], radius=10,
                        fill=(255, 255, 255), outline=(*C["exec"], 255), width=1)
    d.text((cx0 + 12, ey + 52), t, font=f(18, True), fill=INK)
    d.text((cx0 + 12, ey + 80), s, font=f(14), fill=SUB)
    d.text((cx0 + 12, ey + 100), "startActivation", font=f(12), fill=C["exec"])
arrow(CX, ey + 132, CX, ey + 166)

# N8 collect
cy = ey + 166
rbox(MX, cy, MW, 64, C["exec"], "⑦ 收集结果（run.json 持久化）",
     "失败阻断下游 · 可 retryFailed · 路由不可用自动回退继承")
arrow(CX, cy + 64, CX, cy + 98)

# N9 review decision
rvy = cy + 98 + 56
diamond(CX, rvy, 230, 56, C["review"], "设置了审查者？")
arrow(CX + 230, rvy, CX + 780, rvy, C["done"], "否")
arrow(CX, rvy + 56, CX, rvy + 92, C["review"], "是", "left")

# N10 reviewer
rry = rvy + 92
rbox(MX, rry, MW, 72, C["review"], "⑧ 审查阶段（审查者模型）",
     "总指挥自审 或 指定模型；输出 VERDICT")
arrow(CX, rry + 72, CX, rry + 106)

# N11 verdict decision
vy = rry + 106 + 62
diamond(CX, vy, 250, 62, C["review"], "审查结论 VERDICT", "pass / needs_revision / reject")
# pass down
arrow(CX, vy + 62, CX, vy + 104, C["done"], "pass", "left")
# needs_revision loop left back to dispatch
elbow([(CX - 250, vy), (CX - 470, vy), (CX - 470, sy + 35), (MX - 30, sy + 35)],
      C["review"], "needs_revision（≤maxRounds 重跑+复审）")
# reject right
arrow(CX + 250, vy, CX + 360, vy, C["bad"], "reject")
rbox(CX + 360, vy - 38, 300, 76, C["bad"], "escalated", "终止，交人工处理", title_size=20, sub_size=15)

# N12 integrate
iy = vy + 104
rbox(MX, iy, MW, 70, C["plan"], "⑨ 总指挥整合（integrate，可选）",
     "汇总各执行器结果 + 审查意见 → 最终交付")
arrow(CX, iy + 70, CX, iy + 104)

# N13 done
fy = iy + 104
rbox(MX, fy, MW, 70, C["done"], "⑩ 完成 completed",
     "Lead 呈现最终结果；历史写入 history.json 可查可重试")
# no-review branch merges into done
elbow([(CX + 780, rvy), (CX + 780, fy + 35), (MX + MW, fy + 35)], C["done"])

# footer legend
ly = H - 64
d.line([(60, ly - 14), (W - 60, ly - 14)], fill=(225, 228, 233), width=2)
legend = [("lead", "会话/启动"), ("prep", "准备"), ("plan", "规划/整合"),
          ("exec", "并行执行"), ("review", "审查"), ("done", "完成"), ("bad", "驳回")]
lx = 60
for key, lab in legend:
    d.rounded_rectangle([lx, ly, lx + 22, ly + 22], radius=5, fill=(*C[key], 255))
    d.text((lx + 30, ly + 1), lab, font=f(16), fill=SUB)
    lx += 30 + int(d.textlength(lab, font=f(16))) + 34

img.save("D:/deepseek插件/model-crew/docs/workflow.png")
print("saved", img.size)
