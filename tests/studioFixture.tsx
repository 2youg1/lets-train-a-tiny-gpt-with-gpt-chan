// SPDX-License-Identifier: MPL-2.0
import {normalize} from '../src/book'
import {render} from '@solidjs/web'
import { Studio } from '../src/Studio'

render(() => <Studio journal={normalize({})} codes={{'数一数': 'print(1)', '雨夜': 'print("下雨了")'}} />, document.body)
