# SPDX-License-Identifier: MPL-2.0
import argparse
import math
from pathlib import Path

import torch
from torch import nn
import torch.nn.functional as F


# 第一章 · 语料。试着用自己写的 UTF-8 文本替换这些短句。
# 下方会按顺序切分训练集和验证集，结尾几句是留给模型的小考。
STORY = """雨落在山顶，落在天文台的窗前。
白龙坐在窗前，听远处的电车经过海边。
我说，晚安。
她说，明天见。
雨落在海面，落在电车的窗前。
电车开过山脚，窗里有一盏小小的灯。
山顶的灯还亮着，门口放着一把伞。
我说，我来晚了。
她说，茶还没有凉。
白龙把茶杯推到我面前，又把尾巴藏到椅子后面。
风吹过海边，最后一班电车开过山脚。
我问，明天还下雨吗？
她说，明天也要来。
雨落在山顶，天文台的灯亮了。
茶杯里有一片小小的月亮。
我说，今晚的月亮很好看。
她说，别看月亮了，看这里。
屏幕上有一行字，像雨点一样落下来。
我问，为什么它只会说晚安？
她说，因为你只教过它晚安。
我在屏幕上写，明天见。
白龙看了很久，悄悄把那行字写在纸上。
风吹过窗前，纸落在她的椅子后面。
我问，明天几点来？
她说，七点。
雨落在海边，电车的灯亮了。
七点的天文台，窗前有两杯茶。
我说，今天没有下雨。
她说，今天也要来。
白龙把伞放在门口，像把月亮放进茶杯里。
我问，雨停了，为什么还要带伞？
她说，海边的风很大，明天还会下雨。
窗前的屏幕亮了，屏幕上落下一行字。
明天见，明天也要来。
我说，今晚还要等多久？
她说，等茶凉了，等最后一班电车开过山脚。
我问，茶凉了以后呢？
她说，就再放一片茶。
雨落在天文台的窗前，海边的灯还亮着。
我把纸放在她的茶杯前面。
纸上写着，晚安，明天七点见。
白龙看了很久，把尾巴悄悄藏到椅子后面。
山顶的风停了。
我说，晚安。
她说，明天见。
雨落在门口的伞上，落在海边的电车上。
窗前的小灯亮着，白龙又把茶杯推到我面前。
我说，今天来晚了。
她说，七点还没有过，茶还没有凉。
天文台的屏幕上有一行小小的字。
明天见。
我问，明天还有雨吗？
她说，别等雨了，明天七点见。
"""

# 每次读 32 个字，16 段一起学。把每个字表示成 64 个数。
CONTEXT = 32
BATCH = 16
WIDTH = 64
HEADS = 4
DEPTH = 2


def prepare(text):
    cut = int(len(text) * 0.8)
    seen, held_out = text[:cut], text[cut:]
    if min(len(seen), len(held_out)) <= CONTEXT:
        raise ValueError("语料太短，请准备至少 161 个字符。")

    # 集合去重，排序保证每次编号一致。只用训练集建词表。
    # 留出 0 表示没见过的字。生成时我们会把它排除在候选字之外。
    vocab = ["<未知>"] + sorted(set(seen))
    ids = {char: i for i, char in enumerate(vocab)}

    def encode(part):
        return torch.tensor([ids.get(char, 0) for char in part], dtype=torch.long)

    return vocab, encode, encode(seen), encode(held_out)


def sample_batch(train):
    # x 读「明天见」，y 是「天见。」。每个位置都要猜它后面的字。
    starts = torch.randint(len(train) - CONTEXT, (BATCH,))
    positions = starts[:, None] + torch.arange(CONTEXT)
    return train[positions], train[positions + 1]


# 第二章 · 一个字怎样找到前文里和它有关的信息？
class Attention(nn.Module):
    def __init__(self):
        super().__init__()
        assert WIDTH % HEADS == 0
        self.qkv = nn.Linear(WIDTH, 3 * WIDTH, bias=False)
        self.merge = nn.Linear(WIDTH, WIDTH)
        # 行 i 只能看到第 0 到 i 列。右上三角的 True 表示禁止偷看。
        hidden = torch.ones(CONTEXT, CONTEXT, dtype=torch.bool).triu(1)
        self.register_buffer("future", hidden)

    def forward(self, x):
        batch, length, width = x.shape
        size = width // HEADS

        def heads(z):
            # [段数, 字数, 总宽度] → [段数, 注意力头数, 字数, 每头宽度]
            return z.reshape(batch, length, HEADS, size).transpose(1, 2)

        queries, keys, values = self.qkv(x).chunk(3, dim=-1)
        q, k, v = heads(queries), heads(keys), heads(values)
        # @ 是矩阵乘法。每个位置向可见的位置提问，得到相关性分数。
        scores = q @ k.transpose(-1, -2) / math.sqrt(size)
        scores = scores.masked_fill(self.future[:length, :length], -torch.inf)
        weights = F.softmax(scores, dim=-1)  # 每一行的权重之和为 1
        mixed = weights @ v
        joined = mixed.transpose(1, 2).reshape(batch, length, width)
        return self.merge(joined)


class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.before_attention = nn.LayerNorm(WIDTH)
        self.attention = Attention()
        self.before_ffn = nn.LayerNorm(WIDTH)
        self.ffn = nn.Sequential(
            nn.Linear(WIDTH, 4 * WIDTH),
            nn.GELU(),
            nn.Linear(4 * WIDTH, WIDTH),
            nn.Dropout(0.1),
        )

    def forward(self, x):
        # 注意力让不同位置交流。前馈网络再单独处理每个位置。
        # 两次加法是残差连接，保留旧信息，再加上学到的修正。
        x = x + self.attention(self.before_attention(x))
        x = x + self.ffn(self.before_ffn(x))
        return x


class TinyGPT(nn.Module):
    def __init__(self, vocab_size):
        super().__init__()
        self.word = nn.Embedding(vocab_size, WIDTH)
        self.position = nn.Embedding(CONTEXT, WIDTH)
        self.blocks = nn.Sequential(*(Block() for _ in range(DEPTH)))
        self.readout = nn.Sequential(nn.LayerNorm(WIDTH), nn.Linear(WIDTH, vocab_size))

    def forward(self, tokens):
        positions = torch.arange(tokens.shape[1], device=tokens.device)
        x = self.word(tokens) + self.position(positions)
        return self.readout(self.blocks(x))  # 每个位置对词表里所有候选字打分


def loss_for(model, x, y):
    scores = model(x)
    # 把一批句子展平成很多道「猜下一个字」的题。
    # 交叉熵直接接收原始分数，内部已经做了归一化。
    return F.cross_entropy(scores.flatten(0, 1), y.flatten())


@torch.no_grad()
def evaluate(model, data, device):
    # 固定顺序，各取最多 32 段完整的窗口。每轮都评同一批题。
    # 这只是小样本诊断，换语料或换字典后，分数不能直接比较。
    model.eval()
    count = min(32, (len(data) - 1) // CONTEXT)
    end = count * CONTEXT
    x = data[:end].reshape(count, CONTEXT)
    y = data[1:end + 1].reshape(count, CONTEXT)
    return loss_for(model, x.to(device), y.to(device)).item()


# 第三章 · 训练时不断比较「它猜什么」和「真实的下一个字」。
def fit(model, train, valid, device, steps):
    optimizer = torch.optim.AdamW(model.parameters(), lr=0.003)
    for step in range(steps + 1):
        if step % max(1, steps // 5) == 0 or step == steps:
            train_loss = evaluate(model, train, device)
            valid_loss = evaluate(model, valid, device)
            print(f"第 {step:4d} 步    训练 {train_loss:.3f}    验证 {valid_loss:.3f}")
        if step == steps:
            break
        model.train()
        x, y = sample_batch(train)
        optimizer.zero_grad(set_to_none=True)  # 清除上一步的梯度
        loss = loss_for(model, x.to(device), y.to(device))
        loss.backward()                      # 反向传播，求每个参数的梯度
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()                     # 沿着优化器给出的方向调整参数


@torch.no_grad()
def write(model, prompt_ids, vocab, device, length, temperature):
    model.eval()
    tokens = prompt_ids.unsqueeze(0).to(device)
    for _ in range(length):
        recent = tokens[:, -CONTEXT:]
        scores = model(recent)[:, -1, :]  # 续写只用最后一个位置
        scores[:, 0] = -torch.inf
        if temperature == 0:
            chosen = scores.argmax(dim=-1, keepdim=True)
        else:
            probs = F.softmax(scores / temperature, dim=-1)
            chosen = torch.multinomial(probs, num_samples=1)
        tokens = torch.cat([tokens, chosen], dim=1)
    return "".join(vocab[i] for i in tokens[0].tolist())


def main():
    parser = argparse.ArgumentParser(description="训练一只会续写的小 GPT")
    parser.add_argument("--text", type=Path, help="自己的 UTF-8 文本，默认使用雨夜故事")
    parser.add_argument("--steps", type=int, default=300, help="更新参数的次数")
    parser.add_argument("--prompt", help="开头几个字，必须出现在训练集里")
    parser.add_argument("--length", type=int, default=96, help="续写多少字")
    parser.add_argument("--temperature", type=float, default=0.8, help="0 表示总挑最高分")
    parser.add_argument("--seed", type=int, default=7, help="复现实验用的随机种子")
    parser.add_argument("--device", choices=["cpu", "cuda"], default="cpu")
    parser.add_argument("--save", type=Path, help="另存参数、配置和词表，不覆盖已有文件")
    args = parser.parse_args()
    if args.steps < 0 or args.length < 0:
        parser.error("步数和字数不能为负。")
    if args.temperature != 0 and not 0.01 <= args.temperature <= 10:
        parser.error("温度请用 0 或 0.01 到 10 之间的数值。")
    if args.device == "cuda" and not torch.cuda.is_available():
        parser.error("找不到可用的 CUDA 设备。省略 --device cuda 即可使用 CPU。")
    if args.save:
        if args.save.exists():
            parser.error("保存位置已有文件，请换一个文件名。")
        if not args.save.parent.is_dir():
            parser.error(f"保存目录不存在，请先创建文件夹：{args.save.parent}")
    if not -(2**63) <= args.seed < 2**64:
        parser.error("随机种子超出范围。可省略 --seed 使用默认值。")

    torch.manual_seed(args.seed)
    torch.set_num_threads(1)  # 这种规模的小运算，用太多线程反而容易变慢。
    try:
        text = args.text.read_text(encoding="utf-8-sig") if args.text else STORY
    except UnicodeDecodeError:
        parser.error(f"语料不是 UTF-8 文本，请用编辑器另存为 UTF-8 后重试：{args.text}")
    except OSError:
        parser.error(f"无法读取语料，请检查文件路径和读取权限：{args.text}")
    try:
        vocab, encode, train, valid = prepare(text)
    except ValueError as error:
        parser.error(str(error))
    prompt_ids = encode(args.prompt or text[:2])
    if (prompt_ids == 0).any():
        parser.error("开头有训练集没见过的字。省略 --prompt 可以使用语料开头。")

    model = TinyGPT(len(vocab)).to(args.device)
    total = sum(p.numel() for p in model.parameters())
    print(f"参数 {total:,}    词表 {len(vocab)}    设备 {args.device}")
    print(f"训练 {len(train)} 字    验证 {len(valid)} 字    验证中未知字 {(valid == 0).sum().item()} 个")
    fit(model, train, valid, args.device, args.steps)
    print("\n── 白龙的续写 ──")
    print(write(model, prompt_ids, vocab, args.device, args.length, args.temperature))

    if args.save:
        try:
            # The destination might have appeared while training.
            with args.save.open("xb") as file:
                torch.save({
                    "model": model.cpu().state_dict(),
                    "vocab": vocab,
                    "config": {"context": CONTEXT, "width": WIDTH, "heads": HEADS, "depth": DEPTH},
                }, file)
        except FileExistsError:
            parser.error("保存位置已有文件，请换一个文件名。")
        except (OSError, RuntimeError):
            parser.error(f"写入参数失败，请检查保存目录、写入权限和剩余空间：{args.save}")
        print(f"参数已保存到 {args.save}")


if __name__ == "__main__":
    main()
