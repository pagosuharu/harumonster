/**
 * イベントの じっこう。
 *
 * if ぶんを コードに ちらばらせず、
 * データ (Command のはいれつ) を ここが じゅんばんに よみます。
 * あたらしい めいれいを ふやしたいときは
 *   1. src/types/index.ts の Command に かたを たす
 *   2. ここの switch に しょりを たす
 * の 2かしょ だけです。
 */

import { Audio } from '../audio/AudioManager';
import { GameState } from '../game/GameState';
import { Ui } from '../scenes/UIScene';
import { DEX_TOTAL, RIVAL_COUNTER } from '../data/monsters';
import { createMonster } from './monster';
import { PartySystem } from './PartySystem';
import type { Command, ScriptContext } from '../types';

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export async function runScript(commands: Command[], ctx: ScriptContext): Promise<void> {
  for (const cmd of commands) {
    switch (cmd.t) {
      case 'say':
        await Ui.say(cmd.lines);
        break;

      case 'setFlag':
        GameState.setFlag(cmd.flag, cmd.value ?? true);
        break;

      case 'if':
        await runScript(GameState.getFlag(cmd.flag) ? cmd.then : (cmd.else ?? []), ctx);
        break;

      case 'choice': {
        const i = await Ui.choose(cmd.prompt, cmd.options);
        const branch = cmd.branches[i] ?? cmd.branches[cmd.branches.length - 1] ?? [];
        await runScript(branch, ctx);
        break;
      }

      case 'warp':
        ctx.warp(cmd.map, cmd.x, cmd.y, cmd.dir);
        break;

      case 'se':
        Audio.playSe(cmd.name);
        break;

      case 'wait':
        await delay(cmd.ms);
        break;

      case 'face':
        ctx.faceNpc(cmd.npc, cmd.dir);
        break;

      case 'money':
        GameState.addMoney(cmd.delta);
        break;

      case 'giveMonster':
        PartySystem.add(createMonster(cmd.no, cmd.level));
        GameState.markCaught(cmd.no);
        break;

      case 'giveItem':
        GameState.addItem(cmd.item, cmd.count ?? 1);
        break;

      case 'setStarter':
        GameState.player.starter = cmd.no;
        GameState.player.rivalStarter = RIVAL_COUNTER[cmd.no] ?? 4;
        break;

      case 'trainerBattle':
        await ctx.battle(cmd.id);
        break;

      case 'healParty':
        PartySystem.healAll();
        break;

      case 'setVar':
        GameState.setVar(cmd.name, cmd.value);
        break;

      case 'shop':
        await Ui.openShop(cmd.id);
        break;

      case 'giveBadge':
        GameState.addBadge(cmd.id);
        break;

      case 'wildBattle':
        await ctx.wildBattle(cmd.no, cmd.level);
        break;

      case 'ifCaught':
        await runScript(
          GameState.dexState(cmd.no) === 'caught' ? cmd.then : (cmd.else ?? []),
          ctx,
        );
        break;

      case 'takeItem':
        GameState.addItem(cmd.item, -(cmd.count ?? 1));
        break;

      case 'ifHasItem':
        await runScript(
          GameState.itemCount(cmd.item) > 0 ? cmd.then : (cmd.else ?? []),
          ctx,
        );
        break;

      case 'ifDexComplete': {
        let caught = 0;
        for (let no = 1; no <= DEX_TOTAL; no++) {
          if (GameState.dexState(no) === 'caught') caught++;
        }
        await runScript(caught >= DEX_TOTAL ? cmd.then : (cmd.else ?? []), ctx);
        break;
      }

      case 'ending':
        await ctx.ending();
        break;

      case 'setHealPoint':
        GameState.player.healMap = cmd.map;
        GameState.player.healX = cmd.x;
        GameState.player.healY = cmd.y;
        break;

      default: {
        // かたの もれを コンパイル じてんで きづける ように
        const never: never = cmd;
        console.warn('しらない めいれい', never);
      }
    }
  }
}

/** フラグの なまえいちらん (Phase 5 で ふえていきます) */
export const FLAGS = {
  MOM_TOLD: 'mom_told_about_professor',
  MET_PROFESSOR: 'met_professor',
  STARTER_RECEIVED: 'starter_received',
  DEX_RECEIVED: 'dex_received',
  FIRST_RIVAL_BATTLE_DONE: 'first_rival_battle_done',
  BADGE_ROCK: 'badge_rock',
  LEAGUE_UNLOCKED: 'league_unlocked',
  GAME_CLEARED: 'game_cleared',
  AMATSUO_QUEST_STARTED: 'amatsuo_quest_started',
  AMATSUO_CAPTURED: 'amatsuo_captured',
} as const;
