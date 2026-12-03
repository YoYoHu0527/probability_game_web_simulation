import { moneyTitle } from './money'
import { serverRevision, type RuleTable, type ServerRule } from '../games/serverRules'

function row(label: string, value: string) {
  return '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>'
}

function parameterTable(table: RuleTable) {
  const headers = table.columns.map(name => '<th scope="col">' + name + '</th>').join('')
  const body = table.rows.map(cells =>
    '<tr><th scope="row">' + cells[0] + '</th>' +
    cells.slice(1).map(value => '<td>' + value + '</td>').join('') + '</tr>').join('')
  return '<details><summary>' + table.title + '</summary><div class="rule-table-scroll" tabindex="0">' +
    '<table aria-label="' + table.title + '"><thead><tr>' + headers + '</tr></thead><tbody>' + body +
    '</tbody></table></div></details>'
}

const formatGears = (values: number[]) => values.map(moneyTitle).join('、')

export function serverRulePanel(rule: ServerRule, source: string) {
  return '<section class="module server-rules" aria-labelledby="server-rule-title">' +
    '<h2 id="server-rule-title">服务端下注与开奖</h2>' + ruleContents(rule, source, serverRevision) + '</section>'
}

export function ruleContents(rule: ServerRule, source: string, revision?: string) {
  const files = [source, ...(rule.relatedFiles ?? []).map(path => 'chatbar_game/' + path)]
  return '<dl class="rule-steps">' +
    row('下注', rule.bet) + (rule.timing ? row('本期时间', rule.timing) : '') +
    row('开奖', rule.draw) + row('派彩', rule.payout) + (rule.guard ? row('结算条件', rule.guard) : '') +
    (rule.simulation ? row('网页模拟', rule.simulation) : '') +
    '</dl><details><summary>投注档位与限额</summary><dl class="rule-steps">' +
    row('金币档位', formatGears(rule.flower)) + (rule.gold ? row('钻石档位', formatGears(rule.gold)) : '') +
    (rule.multiple ? row('金额校验', '可提交对应币种最低档位的正整数倍，受本期累计限额约束。') : '') +
    (rule.limit ? row('累计限额', rule.limit) : '') + '</dl></details>' +
    (rule.tables ?? []).map(parameterTable).join('') +
    '<details><summary>规则来源</summary>' +
    (revision ? '<p>服务端代码版本 <code>' + revision + '</code></p>' : '') + '<ul>' +
    files.map(path => '<li><code>' + path + '</code></li>').join('') + '</ul></details>'
}
