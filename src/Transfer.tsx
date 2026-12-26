// SPDX-License-Identifier: MPL-2.0
import { createSignal, Show, For, onCleanup, createMemo } from 'solid-js'
import type { JSX } from '@solidjs/web'
import { damagedSave } from './journalStorage'
import { asset } from './media'
import { Icon } from './icons'
import { chapter, route, cue, section, say, type Slot, type Journal } from './book'
import {
  parseTransfer,
  singleSave,
  downloadSave,
  maxFileBytes,
  type ImportFile,
  type ImportPlan,
} from './savefiles'
import './transfer.css'

export type Transfers = {
  journal: Journal
  backup: () => void
  damaged?: string | null
  recover: (plan: ImportPlan) => boolean | 'conflict'
  restore: (s: Slot) => void
}
const pad = (n: number) => String(n).padStart(2, '0')
const date = (time: number) => new Date(time).toLocaleString('zh-CN', { hour12: false })
const where = (s: Slot) =>
  (s.mark.lap === 2 ? '重逢 · ' : '') + section(s.mark.c) + '　' + chapter(s.mark).title
const filled = (journal: Journal) =>
  [journal.auto, ...journal.saves, journal.quick].flatMap((s, n) =>
    s ? [{ slot: s, name: n === 0 ? '自动' : n > journal.saves.length ? '快速' : pad(n), id: n }] : [],
  )
export function Postcard(p: { slot: Slot }) {
  const art = () => cue(p.slot.mark).art
  return (
    <div class="postcard">
      <img src={asset('/thumb/' + art() + '.webp')} alt="" />
      <div>
        <b>{where(p.slot)}</b>
        <p>{say(p.slot.mark).text}</p>
        <small>
          {date(p.slot.time)}　·　第 {route.ordinal(p.slot.mark) + 1} 句
        </small>
      </div>
    </div>
  )
}

export function Transfer(p: Transfers & { settings?: boolean; children?: JSX.Element }) {
  let file!: HTMLInputElement,
    region!: HTMLDivElement,
    serial = 0
  const [open, setOpen] = createSignal(false)
  const [incoming, setIncoming] = createSignal<ImportFile>()
  const [selected, choose] = createSignal(0)
  const [index, select] = createSignal(-1)
  const [all, setAll] = createSignal(false)
  const [confirm, setConfirm] = createSignal(false)
  const [error, setError] = createSignal('')
  const [notice, setNotice] = createSignal('')
  const [stored, setStored] = createSignal<Slot>()
  const [drag, setDrag] = createSignal(false)
  const available = createMemo(() => filled(p.journal))
  const bundle = () => {
    const s = incoming()
    return s?.kind === 'journal' ? s.journal : undefined
  }
  const pages = createMemo(() => {
    const data = incoming()
    if (!data) return available()
    return data.kind === 'page' ? [{ slot: data.slot, name: '单独存档', id: 0 }] : filled(data.journal)
  })
  const pick = () => pages()[selected()]
  const target = () => p.journal.saves[index()]
  function reset() {
    serial++
    setOpen(false)
    setIncoming(undefined)
    setStored(undefined)
    setAll(false)
    setConfirm(false)
    setNotice('')
    setError('')
    choose(0)
    select(p.journal.saves.findIndex((s) => !s))
  }
  onCleanup(() => {
    serial++
  })
  function reveal() {
    requestAnimationFrame(() => {
      if (!region?.isConnected) return
      region.scrollIntoView({ block: 'nearest' })
      region.focus({ preventScroll: true })
    })
  }
  function send() {
    if (p.settings) {
      p.backup()
      return
    }
    reset()
    setOpen(true)
    reveal()
  }
  async function read(data: File) {
    reset()
    const token = serial
    try {
      if (data.size > maxFileBytes) throw Error('oversize')
      const contents = await data.text()
      if (serial !== token) return
      const decoded = parseTransfer(contents)
      setIncoming(decoded)
      if (decoded.kind === 'journal' && !filled(decoded.journal).length) setAll(true)
      setOpen(true)
    } catch {
      if (serial !== token) return
      setError(
        data.size > maxFileBytes
          ? '无法导入。文件超过 3 MB。'
          : '无法导入。请选择本游戏导出的 JSON 存档，原进度已保留。',
      )
    }
    reveal()
  }
  function commit() {
    if (!incoming()) return
    if ((all() || target()) && !confirm()) {
      setConfirm(true)
      return
    }
    if (all()) {
      const journal = bundle()
      if (!journal) return
      const ok = p.recover({ journal })
      if (ok !== true) {
        setConfirm(false)
        setError(ok === 'conflict' ? '其他窗口有新存档。请先刷新并备份，再决定是否恢复整本。'
          : '浏览器没有足够的存储空间，原进度仍然保留。可以先取出其中一份存档。')
      }
    } else {
      const page = pick()
      if (!page || index() < 0) return
      const ok = p.recover({ slot: page.slot, index: index() })
      if (ok === 'conflict') {
        setConfirm(false)
        setError('其他窗口有新存档，未覆盖。请核对后重新选择档位。')
        reveal()
        return
      }
      setStored(page.slot)
      setNotice(
        ok
          ? '已存入 ' + pad(index() + 1) + '。自动存档没有改变。'
          : '存档 ' + pad(index() + 1) + ' 仅在本次打开期间可用，请保留原文件。',
      )
      reveal()
    }
  }
  return (
    <div
      class="exchange"
      ref={region}
      tabindex="-1"
      data-drag={drag() ? 'yes' : 'no'}
      onDragOver={(e) => {
        if (e.dataTransfer?.types.includes('Files')) {
          e.preventDefault()
          setDrag(true)
        }
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setDrag(false)
        const data = e.dataTransfer?.files[0]
        if (data) void read(data)
      }}
    >
      <Show when={p.settings && (p.damaged != null || damagedSave() != null)}>
        <p class="exchange-note">检测到无法读取的旧记录。可以保留原文，再从完整备份恢复。
          <button class="transfer-quiet" onClick={() => downloadSave(p.damaged ?? damagedSave() ?? '', 'damaged')}>
            导出损坏的原记录
          </button>
        </p>
      </Show>
      <div class="exchange-bar">
        <button class="transfer-btn" disabled={!available().length && !p.settings} onClick={send}>
          <Icon name="export" />
          导出存档
        </button>
        <button class="transfer-btn" onClick={() => file.click()}>
          <Icon name="import" />
          导入存档
        </button>
        <Show when={!p.settings}>
          <button class="transfer-quiet" onClick={p.backup}>
            备份全部
          </button>
        </Show>
        <input
          ref={file}
          hidden
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const data = e.currentTarget.files?.[0]
            e.currentTarget.value = ''
            if (data) void read(data)
          }}
        />
      </div>
      <Show when={error()}>
        <p role="alert" class="exchange-error">
          {error()}
        </p>
      </Show>
      <Show
        when={open()}
        fallback={
          <>
            <p class="exchange-note">
              {p.settings
                ? '在这里备份全部进度、模型、手账、画廊和设置。练习本草稿留在本机。想分享一份进度，请到「读取进度」。'
                : '导出一份进度给朋友，或把收到的 JSON 存档拖到这里。'}
            </p>
            {p.children}
          </>
        }
      >
        <div class="exchange-body">
          <h3>
            {stored()
              ? '收到的存档'
              : incoming()
                ? bundle()
                  ? '导入整本手账或取出一份进度'
                  : '导入一份进度'
                : '分享一份进度'}
          </h3>
          <Show
            when={!stored()}
            fallback={
              <>
                <Postcard slot={stored()!} />
                <p role="status">{notice()}</p>
                <div class="exchange-controls">
                  <button class="action" onClick={() => p.restore(stored()!)}>
                    从这里继续
                  </button>
                  <button onClick={reset}>返回列表</button>
                </div>
              </>
            }
          >
            <Show when={bundle() && pages().length}>
              <div class="exchange-mode">
                <button
                  aria-pressed={!all() ? 'true' : 'false'}
                  onClick={() => {
                    setAll(false)
                    setConfirm(false)
                  }}
                >
                  只取一份
                </button>
                <button
                  aria-pressed={all() ? 'true' : 'false'}
                  onClick={() => {
                    setAll(true)
                    setConfirm(false)
                  }}
                >
                  恢复全部
                </button>
              </div>
            </Show>
            <Show
              when={!all()}
              fallback={
                <Show when={bundle()}>
                  {(j) => (
                    <>
                      <p>
                        这份备份有 {pages().length} 份进度、{j().plates.length} 张插画、
                        {Object.keys(j().codes).length} 份实验笔记和 {j().endings.length} 个结局。
                      </p>
                      <Show when={pick()}>{(page) => <Postcard slot={page().slot} />}</Show>
                      <p>
                        将替换自动存档、快速存档、手动存档、已读记录、收藏、手账及设置，随后返回标题。恢复全部时请选择自己的备份。
                      </p>
                    </>
                  )}
                </Show>
              }
            >
              <Show when={pages().length > 1}>
                <div class="exchange-field">
                  <span>选择进度</span>
                  <select
                    aria-label="选择进度"
                    value={selected()}
                    onChange={(e) => {
                      choose(+e.currentTarget.value)
                      setConfirm(false)
                      setNotice('')
                    }}
                  >
                    <For each={pages()}>
                      {(pg, i) => (
                        <option value={i()}>
                          {pg.name}　{where(pg.slot)}　{date(pg.slot.time)}
                        </option>
                      )}
                    </For>
                  </select>
                </div>
              </Show>
              <Show when={pick()}>{(pg) => <Postcard slot={pg().slot} />}</Show>
              <Show
                when={incoming()}
                fallback={
                  <p>
                    只带上剧情进度、周目、选择和最近 512 句回看。画面中的两行续写和模拟成绩会保留。手账、代码、模型参数及设置留在本机。
                  </p>
                }
              >
                <div class="exchange-field">
                  <span>存入位置</span>
                  <select
                    aria-label="存入位置"
                    value={index()}
                    onChange={(e) => {
                      select(+e.currentTarget.value)
                      setConfirm(false)
                    }}
                  >
                    <Show when={index() < 0}>
                      <option value={-1}>没有空位，请选择要替换的存档</option>
                    </Show>
                    <For each={p.journal.saves}>
                      {(s, i) => (
                        <option value={i()}>
                          {pad(i() + 1)}　{s ? where(s) + '　' + date(s.time) : '空白存档'}
                        </option>
                      )}
                    </For>
                  </select>
                </div>
                <Show
                  when={target()}
                  fallback={<p>保留本机的自动存档、手账、画廊和设置。读档后才会更新自动存档。</p>}
                >
                  {(s) => (
                    <p class="exchange-warn">
                      这个位置已有「{where(s())}」　{date(s().time)}
                    </p>
                  )}
                </Show>
              </Show>
            </Show>
            <Show when={confirm()}>
              <p class="exchange-warn" role="alert">
                {all() ? '本机当前的全部游戏进度将被替换。' : '存档 ' + pad(index() + 1) + ' 将被替换。'}
                <button onClick={p.backup}>先备份本机进度</button>
              </p>
            </Show>
            <div class="exchange-controls">
              <Show
                when={incoming()}
                fallback={
                  <button
                    class="action"
                    onClick={() => {
                      const pg = pick()
                      if (pg) {
                        downloadSave(singleSave(pg.slot), 'slot-' + pad(pg.id))
                        setNotice('已请求下载。把这个 JSON 文件发给朋友，在「继续故事」中导入即可。')
                      }
                    }}
                  >
                    下载单个存档
                  </button>
                }
              >
                <button class="action" disabled={!all() && index() < 0} onClick={commit}>
                  {all()
                    ? confirm()
                      ? '确认恢复全部'
                      : '替换本机进度'
                    : index() < 0
                      ? '存入存档'
                      : (confirm() ? '确认替换 ' : target() ? '替换 ' : '存入 ') + pad(index() + 1)}
                </button>
              </Show>
              <button onClick={() => (confirm() ? setConfirm(false) : reset())}>
                {notice() ? '返回列表' : '取消'}
              </button>
            </div>
            <Show when={notice()}>
              <p role="status">{notice()}</p>
            </Show>
          </Show>
        </div>
      </Show>
    </div>
  )
}
