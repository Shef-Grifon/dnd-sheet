# Собирает creatures.json: звери и особые фамильяры из SRD 5.2 (CC-BY-4.0, данные Open5e),
# с русским переводом названий, черт и действий. Запуск: python make_creatures.py <all.json из Open5e>
import json, re, sys, os

NAMES = {'Allosaurus':'Аллозавр','Ankylosaurus':'Анкилозавр','Ape':'Обезьяна','Archelon':'Архелон','Baboon':'Павиан','Badger':'Барсук','Bat':'Летучая мышь','Black Bear':'Чёрный медведь','Blood Hawk':'Кровавый ястреб','Boar':'Кабан','Brown Bear':'Бурый медведь','Camel':'Верблюд','Cat':'Кошка','Constrictor Snake':'Удав','Crab':'Краб','Crocodile':'Крокодил','Deer':'Олень','Dire Wolf':'Лютый волк','Draft Horse':'Тягловая лошадь','Eagle':'Орёл','Elephant':'Слон','Elk':'Лось','Frog':'Лягушка','Giant Ape':'Гигантская обезьяна','Giant Badger':'Гигантский барсук','Giant Bat':'Гигантская летучая мышь','Giant Boar':'Гигантский кабан','Giant Centipede':'Гигантская многоножка','Giant Constrictor Snake':'Гигантский удав','Giant Crab':'Гигантский краб','Giant Crocodile':'Гигантский крокодил','Giant Fire Beetle':'Гигантский огненный жук','Giant Fly':'Гигантская муха','Giant Frog':'Гигантская лягушка','Giant Goat':'Гигантский козёл','Giant Hyena':'Гигантская гиена','Giant Lizard':'Гигантская ящерица','Giant Octopus':'Гигантский осьминог','Giant Rat':'Гигантская крыса','Giant Scorpion':'Гигантский скорпион','Giant Seahorse':'Гигантский морской конёк','Giant Shark':'Гигантская акула','Giant Spider':'Гигантский паук','Giant Toad':'Гигантская жаба','Giant Venomous Snake':'Гигантская ядовитая змея','Giant Wasp':'Гигантская оса','Giant Weasel':'Гигантская ласка','Giant Wolf Spider':'Гигантский паук-волк','Goat':'Козёл','Hawk':'Ястреб','Hippopotamus':'Бегемот','Hunter Shark':'Акула-охотник','Hyena':'Гиена','Jackal':'Шакал','Killer Whale':'Косатка','Lion':'Лев','Lizard':'Ящерица','Mammoth':'Мамонт','Mastiff':'Мастиф','Mule':'Мул','Octopus':'Осьминог','Owl':'Сова','Panther':'Пантера','Piranha':'Пиранья','Plesiosaurus':'Плезиозавр','Polar Bear':'Белый медведь','Pony':'Пони','Pteranodon':'Птеранодон','Rat':'Крыса','Raven':'Ворон','Reef Shark':'Рифовая акула','Rhinoceros':'Носорог','Riding Horse':'Ездовая лошадь','Saber-Toothed Tiger':'Саблезубый тигр','Scorpion':'Скорпион','Seahorse':'Морской конёк','Spider':'Паук','Swarm of Bats':'Стая летучих мышей','Swarm of Insects':'Рой насекомых','Swarm of Piranhas':'Стая пираний','Swarm of Rats':'Стая крыс','Swarm of Ravens':'Стая воронов','Swarm of Venomous Snakes':'Клубок ядовитых змей','Tiger':'Тигр','Triceratops':'Трицератопс','Tyrannosaurus Rex':'Тираннозавр','Venomous Snake':'Ядовитая змея','Vulture':'Стервятник','Warhorse':'Боевой конь','Weasel':'Ласка','Wolf':'Волк','Imp':'Бес','Pseudodragon':'Псевдодракон','Quasit':'Квазит','Sprite':'Спрайт','Skeleton':'Скелет'}
SPECIAL = ['Imp','Pseudodragon','Quasit','Sprite','Skeleton']
ACT = {'Bite':'Укус','Claws':'Когти','Claw':'Коготь','Multiattack':'Мультиатака','Tail':'Хвост','Fist':'Кулак','Rock':'Камень','Rend':'Разорвать','Beak':'Клюв','Beaks':'Клювы','Gore':'Бодание','Scratch':'Царапина','Constrict':'Сдавливание','Ram':'Таран','Hooves':'Копыта','Talons':'Когти','Trample':'Растаптывание','Boulder Toss':'Бросок валуна','Leap':'Прыжок','Swallow':'Проглатывание','Rampage':'Буйство','Tentacles':'Щупальца','Ink Cloud':'Чернильное облако','Sting':'Жало','Bubble Dash':'Рывок в пузырях','Web':'Паутина','Invisibility':'Невидимость','Shape-Shift':'Смена облика','Roar':'Рёв','Nimble Escape':'Ловкое бегство','Scare':'Испуг','Shortbow':'Короткий лук','Shortsword':'Короткий меч','Enchanting Bow':'Чарующий лук','Heart Sight':'Взгляд в сердце','Needle Sword':'Меч-игла','Bites':'Укусы','Cacophony':'Какофония','Pincer':'Клешня','Hoof':'Копыто','Slam':'Удар','Spit':'Плевок'}
TRAIT = {
 'Pack Tactics':('Тактика стаи','{X} совершает с преимуществом броски атаки по существу, если в пределах 5 фт от него есть хотя бы один дееспособный союзник {X2}.'),
 'Water Breathing':('Подводное дыхание',None),'Amphibious':('Амфибия','{X} может дышать и воздухом, и водой.'),
 'Spider Climb':('Паучье лазание','Может лазать по сложным поверхностям, в том числе по потолку, без проверок характеристик.'),
 'Swarm':('Рой','Рой может занимать пространство другого существа и наоборот и проходить через отверстия, в которые пролезет крошечное существо. Рой не может восстанавливать хиты и получать временные хиты.'),
 'Hold Breath':('Задержка дыхания',None),'Standing Leap':('Прыжок с места',None),
 'Flyby':('Облёт','Не провоцирует атаки по возможности, когда вылетает из досягаемости врага.'),
 'Bloodied Fury':('Ярость раненого','Пока у него осталось не больше половины хитов, совершает броски атаки с преимуществом.'),
 'Agile':('Проворство','Не провоцирует атаки по возможности, когда выходит из досягаемости врага.'),
 'Web Walker':('Хождение по паутине','Игнорирует ограничения перемещения из-за паутины и знает, где находятся другие существа, касающиеся той же паутины.'),
 'Running Leap':('Прыжок с разбега','С разбега 10 фт может прыгнуть в длину на 25 фт.'),
 'Jumper':('Прыгун','Дальность прыжка определяется Ловкостью, а не Силой.'),
 'Illumination':('Свечение','Излучает яркий свет в радиусе 10 фт и тусклый ещё на 10 фт.'),
 'Beast of Burden':('Вьючное животное','Для грузоподъёмности считается на один размер больше.'),
 'Compression':('Сжатие','Может протиснуться в щель шириной 1 дюйм без лишних затрат перемещения.'),
 'Mimicry':('Подражание','Может подражать простым звукам, например шёпоту или писку. Слушатель распознаёт подделку успешной проверкой Мудрости (Проницательность) Сл 10.'),
 'Magic Resistance':('Сопротивление магии','Совершает с преимуществом спасброски от заклинаний и других магических эффектов.'),
}
DMG = {'Piercing':'колющего','Slashing':'рубящего','Bludgeoning':'дробящего','Poison':'ядом','Fire':'огнём','Acid':'кислотой','Cold':'холодом','Lightning':'молнией','Necrotic':'некротического','Radiant':'излучением','Force':'силовым полем','Psychic':'психического','Thunder':'звуком'}
COND = {'Prone':'Опрокинут','Grappled':'Схвачен','Restrained':'Опутан','Poisoned':'Отравлен','Frightened':'Испуган','Blinded':'Ослеплён','Deafened':'Оглох','Charmed':'Очарован','Unconscious':'Без сознания','Incapacitated':'Недееспособен','Invisible':'Невидим'}
SAVE = {'Strength':'Силы','Dexterity':'Ловкости','Constitution':'Телосложения','Intelligence':'Интеллекта','Wisdom':'Мудрости','Charisma':'Харизмы'}
SIZE = {'Tiny':'Крошечный','Small':'Маленький','Medium':'Средний','Large':'Большой','Huge':'Огромный','Gargantuan':'Громадный'}
TYPE = {'Beast':'зверь','Fiend':'исчадие','Fey':'фея','Undead':'нежить','Dragon':'дракон','Monstrosity':'чудовище','Celestial':'небожитель'}

def dmg(m):
    return m.group(1) + ' урона ' + DMG.get(m.group(2), m.group(2).lower())

def tr(t, who):
    t = t.replace('|XPHB|', ' ').replace('[Area of Effect]', '').replace('Cover Total Cover', 'полное укрытие').replace('_Trigger:_', 'Триггер:').replace('_Response:_', 'Реакция:').replace('Response:', 'Реакция:')
    t = re.sub(r'Melee or Ranged Attack Roll:', 'Рукопашная или дальнобойная атака:', t)
    t = re.sub(r'Melee Attack Roll:', 'Рукопашная атака:', t)
    t = re.sub(r'Ranged Attack Roll:', 'Дальнобойная атака:', t)
    t = re.sub(r'(\+\d+) to hit', r'\1', t)
    t = re.sub(r'\(with Advantage if the target doesn\'t have all its Hit Points\)', '(с преимуществом, если у цели не все хиты)', t)
    t = re.sub(r'reach (\d+) (?:ft\.|feet\.)', r'досягаемость \1 фт.', t)
    t = re.sub(r'range (\d+)/(\d+) ft\.', r'дистанция \1/\2 фт.', t)
    t = t.replace('Hit: ', 'Попадание: ')
    t = re.sub(r'(\d+(?: \([^)]*\))?) (Piercing|Slashing|Bludgeoning|Poison|Fire|Acid|Cold|Lightning|Necrotic|Radiant|Force|Psychic|Thunder) damage', dmg, t)
    t = re.sub(r'(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) Saving Throw: DC (\d+),', lambda m: 'Спасбросок ' + SAVE[m.group(1)] + ' Сл ' + m.group(2) + ':', t)
    t = t.replace('Failure by 5 or More:', 'Провал на 5 и больше:').replace('Failure:', 'Провал:').replace('Success: Half damage only.', 'Успех: только половина урона.').replace('Success: Half damage.', 'Успех: половина урона.')
    for k, v in COND.items():
        t = re.sub(r'has the ' + k + r' condition', 'получает состояние «' + v + '»', t)
        t = re.sub(r'the ' + k + r' condition', 'состояние «' + v + '»', t)
        t = re.sub(r'\b' + k + r'\b', v, t)
    R = [
     (r'\(escape DC (\d+)\)', r'(Сл высвобождения \1)'),
     (r'from one of two claws', 'одной из двух клешней'), (r'from all eight tentacles', 'всеми восемью щупальцами'),
     (r'If the target is a (\w+) or smaller creature and the [\w\- ]+? moved (\d+)\+ feet straight toward it immediately before the hit, the target takes an extra ', lambda m: 'Если цель размера ' + SIZE[m.group(1)] + ' или меньше и существо переместилось перед попаданием не меньше чем на ' + m.group(2) + ' фт по прямой к ней, цель получает дополнительно '),
     (r'(?:If|if) (?:the )?target is (?:a )?(\w+) or smaller(?: creature)? and the [\w\- ]+? moved (\d+)\+ feet straight toward it immediately before the hit, ', lambda m: 'Если цель размера ' + SIZE[m.group(1)] + ' или меньше и существо переместилось перед попаданием не меньше чем на ' + m.group(2) + ' фт по прямой к ней, '),
     (r'If the target is a (\w+) or smaller creature, ', lambda m: 'Если цель размера ' + SIZE[m.group(1)] + ' или меньше, '),
     (r'(?:it|the target) получает состояние', 'она получает состояние'),
     (r' and has the состояние', ' и получает состояние'), (r'and получает', 'и получает'),
     (r'While Grappled, the target получает состояние «Опутан»', 'Пока цель схвачена, она Опутана'),
     (r'While Схвачен, the target получает состояние «Опутан»', 'Пока цель схвачена, она Опутана'),
     (r"and can't be targeted by the [\w ]+?'s Tail\.", 'и существо не может атаковать её Хвостом.'),
     (r'and the [\w\- ]+? can make one Bite attack against it\.', 'и существо может совершить по ней одну атаку Укусом.'),
     (r'The [\w\- ]+? makes two (\w+) attacks\.', lambda m: 'Совершает две атаки: ' + ACT.get(m.group(1), m.group(1)) + '.'),
     (r'The [\w\- ]+? makes one (\w+) attack and one (\w+) attack\.', lambda m: 'Совершает одну атаку ' + ACT.get(m.group(1), m.group(1)) + ' и одну атаку ' + ACT.get(m.group(2), m.group(2)) + '.'),
     (r'The [\w\- ]+? makes two (\w+) attacks and one (\w+) attack\.', lambda m: 'Совершает две атаки ' + ACT.get(m.group(1), m.group(1)) + ' и одну атаку ' + ACT.get(m.group(2), m.group(2)) + '.'),
     (r'The [\w\- ]+? makes one (\w+) attack and uses (\w+)\.', lambda m: 'Совершает одну атаку ' + ACT.get(m.group(1), m.group(1)) + ' и использует ' + ACT.get(m.group(2), m.group(2)) + '.'),
     (r'It can replace one attack with a use of Roar\.', 'Одну атаку можно заменить Рёвом.'),
     (r', or (\d+(?: \([^)]*\))? урона \w+) if the target is Bloodied\.', r', или \1, если у цели не больше половины хитов.'),
     (r', or (\d+(?: \([^)]*\))? урона \w+) if the swarm is Bloodied', r', или \1, если у роя не больше половины хитов'),
     (r'—or (\d+(?: \([^)]*\))? урона \w+) if the swarm is Bloodied—', r' (или \1, если у роя не больше половины хитов)'),
     (r', or (\d+(?: \([^)]*\))? урона \w+) if the [\w ]+? moved (\d+)\+ feet straight toward the target immediately before the hit\.', r', или \1, если перед попаданием переместился не меньше чем на \2 фт по прямой к цели.'),
     (r' ?plus ', ' плюс '),
     (r'While Схвачен, она получает состояние «Опутан»', 'Пока цель схвачена, она Опутана'),
     (r", and она получает состояние «([^»]+)» until the start of the [\w ]+?'s next turn\.", r', и цель получает состояние «\1» до начала следующего хода существа.'),
     (r", and она получает состояние «([^»]+)»", r', и цель получает состояние «\1»'),
     (r', the target takes an extra ', ', цель получает дополнительно '),
     (r' for 1 hour\.', ' на 1 час.'),
     (r'and the target получает состояние «Отравлен» until the start of the [\w ]+?\'s next turn\.', 'и цель Отравлена до начала следующего хода существа.'),
     (r', and the target получает состояние «Отравлен» until the start of the [\w ]+?\'s next turn\.', ', и цель Отравлена до начала следующего хода существа.'),
     (r'one (\w+) or smaller creature the [\w ]+? can see within (\d+) feet\.', lambda m: 'одно существо размера ' + SIZE[m.group(1)] + ' или меньше, видимое в пределах ' + m.group(2) + ' фт.'),
     (r'one creature the [\w ]+? can see within (\d+) feet\.', r'одно видимое существо в пределах \1 фт.'),
     (r'one creature within (\d+) feet the sprite can see \(Celestials, Fiends, and Undead automatically fail the save\)\.', r'одно видимое существо в пределах \1 фт (небожители, исчадия и нежить проваливают автоматически).'),
     (r'one creature within (\d+) feet that получает состояние «Опрокинут»\.', r'одно Опрокинутое существо в пределах \1 фт.'),
     (r'one creature within (\d+) feet that has состояние «Опрокинут»\.', r'одно Опрокинутое существо в пределах \1 фт.'),
     (r'one creature within (\d+) feet\.', r'одно существо в пределах \1 фт.'),
     (r"one creature in the swarm's space\.", 'одно существо в пространстве роя.'),
     (r', and the target получает состояние «Схвачен»', ', и цель Схвачена'),
     (r'The target получает состояние «Опутан» until the web is destroyed \(AC 10; HP 5; Vulnerability to Fire damage; Immunity to Poison and Psychic damage\)\.', 'Цель Опутана, пока паутина не уничтожена (КЗ 10; 5 хитов; уязвимость к огню; иммунитет к яду и психическому урону).'),
     (r'The target получает состояние «Испуган» until the start of the [\w ]+?\'s next turn\.', 'Цель Испугана до начала следующего хода существа.'),
     (r'The target получает состояние «Испуган»\. At the end of each of its turns, the target repeats the save, ending the effect on itself on a success\. After 1 minute, it succeeds automatically\.', 'Цель Испугана. В конце каждого своего хода повторяет спасбросок, при успехе эффект заканчивается. Через 1 минуту успех автоматический.'),
     (r'The target получает состояние «Оглох» until the start of the swarm\'s next turn\. While Оглох, the target also has Disadvantage on ability checks and attack rolls\.', 'Цель Оглохла до начала следующего хода роя; пока так, совершает проверки и атаки с помехой.'),
     (r'The sprite knows the target\'s emotions and alignment\.', 'Спрайт узнаёт эмоции и мировоззрение цели.'),
     (r', and the target получает состояние «Очарован» until the start of the sprite\'s next turn\.', ', и цель Очарована до начала следующего хода спрайта.'),
     (r'урона ядом, and the target получает состояние «Отравлен» for 1 hour\.', 'урона ядом, и цель Отравлена на 1 час.'),
     (r'While Отравлен, the target also получает состояние «Без сознания», which ends early if the target takes damage or a creature within 5 feet of it takes an action to wake it\.', 'Пока цель Отравлена, она также Без сознания; это заканчивается, если она получает урон или кто-то рядом действием будит её.'),
     (r'The (\w+) casts Invisibility on itself, requiring no spell components and using Charisma as the spellcasting ability\.\s*(- \*\*At Will:\*\* Invisibility)?', 'Накладывает на себя «Невидимость» без компонентов (заклинательная характеристика — Харизма). Неограниченно.'),
     (r'each creature in a 5-foot-radius\s+Sphere\s+(?:Sphere\s+)?centered on that point\.', 'каждое существо в сфере радиусом 5 фт с центром в этой точке.'),
     (r'The ape hurls a boulder at a point it can see within 90 feet\.', 'Обезьяна бросает валун в видимую точку в пределах 90 фт.'),
     (r'Если цель размера (\S+) или меньше, it получает состояние', r'Если цель размера \1 или меньше, она получает состояние'),
     (r'The ape jumps up to 30 feet by spending 10 feet of movement\.', 'Прыгает на расстояние до 30 фт, тратя 10 фт перемещения.'),
     (r'Immediately after dealing damage to a creature that was already Bloodied, the hyena can move up to half its Speed, and it makes one Bite attack\.', 'Сразу после того, как гиена ранит существо, у которого уже не больше половины хитов, она может переместиться на половину скорости и совершить одну атаку Укусом.'),
     (r'While underwater, the seahorse moves up to half its Swim Speed without provoking Opportunity Attacks\.', 'Под водой перемещается на половину скорости плавания, не провоцируя атак по возможности.'),
     (r'While underwater, the seahorse moves up to its Swim Speed without provoking Opportunity Attacks\.', 'Под водой перемещается на свою скорость плавания, не провоцируя атак по возможности.'),
     (r'The (\w+) takes the Disengage or Hide action\.', 'Совершает действие Отход или Засада.'),
     (r'Триггер: The octopus takes damage while underwater\. Реакция: The octopus releases ink that fills a 10-foot Cube centered on itself, and the octopus moves up to its Swim Speed\. The Cube is Heavily Obscured for 1 minute or until a strong current or similar effect disperses the ink\.', 'Триггер: осьминог получает урон под водой. Реакция: выпускает чернила, заполняющие куб 10 фт вокруг себя, и плывёт на свою скорость плавания. Куб — сильно заслонённая местность на 1 минуту или пока течение не рассеет чернила.'),
     (r'Триггер: A creature ends its turn within 5 feet of the octopus while underwater\. Реакция: The octopus releases ink that fills a 5-foot Cube centered on itself, and the octopus moves up to its Swim Speed\. The Cube is Heavily Obscured for 1 minute or until a strong current or similar effect disperses the ink\.', 'Триггер: существо заканчивает ход в пределах 5 фт от осьминога под водой. Реакция: выпускает чернила, заполняющие куб 5 фт вокруг себя, и плывёт на свою скорость плавания. Куб — сильно заслонённая местность на 1 минуту.'),
     (r'The (\w+) shape-shifts to resemble a rat \(Speed 20 ft\.\), a raven \(20 ft\., Fly 60 ft\.\), or a spider \(20 ft\., Climb 20 ft\.\), or it returns to its true form\. Its statistics are the same in each form, except for its Speed\. Any equipment it is wearing or carrying isn\'t transformed\.', 'Превращается в крысу (скорость 20 фт), ворона (20 фт, полёт 60 фт) или паука (20 фт, лазание 20 фт) либо возвращается в истинный облик. Характеристики те же, кроме скорости; снаряжение не превращается.'),
     (r'The (\w+) shape-shifts to resemble a bat \(Speed 10 ft\., Fly 40 ft\.\), a centipede \(40 ft\., Climb 40 ft\.\), or a toad \(40 ft\., Swim 40 ft\.\), or it returns to its true form\. Its game statistics are the same in each form, except for its Speed\. Any equipment it is wearing or carrying isn\'t transformed\.', 'Превращается в летучую мышь (скорость 10 фт, полёт 40 фт), многоножку (40 фт, лазание 40 фт) или жабу (40 фт, плавание 40 фт) либо возвращается в истинный облик. Характеристики те же, кроме скорости; снаряжение не превращается.'),
     (r'The frog swallows a Small or smaller target it is grappling\..*', 'Лягушка проглатывает схваченную цель размера Маленький или меньше. Проглоченная цель Ослеплена и Опутана, у неё полное укрытие от эффектов снаружи; лягушка не может кусать. В конце следующего хода лягушки цель получает 5 (2d4) урона кислотой и, если выжила, выплёвывается Опрокинутой. Если лягушка умирает, цель выбирается, потратив 5 фт перемещения.'),
     (r'The toad swallows a Medium or smaller target it is grappling\..*', 'Жаба проглатывает схваченную цель размера Средний или меньше. Проглоченная цель Ослеплена и Опутана, у неё полное укрытие от эффектов снаружи, и в конце каждого хода жабы она получает 10 (3d6) урона кислотой. Одновременно только одна цель; пока она внутри, жаба не кусает. Если жаба умирает, цель выбирается, потратив 5 фт перемещения, и оказывается Опрокинутой.'),
    ]
    for a, b in R:
        t = re.sub(a, b, t)
    t = re.sub(r'урона (колющего|рубящего|дробящего|некротического|психического)', r'\1 урона', t)
    t = t.replace('Провал: Цель', 'Провал: цель')
    return t.strip()

def trait(name, desc, who):
    n, d = TRAIT.get(name, (name, None))
    if d is None:
        m = re.search(r'hold its breath for ([\w ]+)\.', desc)
        if name == 'Hold Breath' and m:
            d = 'Может задерживать дыхание на ' + m.group(1).replace('1 hour', '1 час').replace('10 minutes', '10 минут').replace('30 minutes', '30 минут') + '.'
        elif name == 'Water Breathing':
            d = 'Дышит только под водой.' + (' Вне воды может задержать дыхание на 1 час.' if '1 hour' in desc else '')
        elif name == 'Standing Leap':
            m = re.findall(r'(\d+) feet', desc); d = 'Прыгает в длину до ' + m[0] + ' фт и в высоту до ' + m[1] + ' фт, с разбегом или без.'
        else:
            d = desc
    if name == 'Spider Climb' and desc.startswith('If the swarm'):
        d = 'Если у роя есть скорость лазания, он может лазать по сложным поверхностям, в том числе по потолку, без проверок.'
    if name == 'Pack Tactics':
        d = 'Совершает с преимуществом броски атаки по существу, если в пределах 5 фт от этого существа есть хотя бы один дееспособный союзник.'
    if name == 'Amphibious':
        d = 'Может дышать и воздухом, и водой.'
    return n, d

src = sys.argv[1]
A = json.load(open(src, encoding='utf-8'))
out = []
left = []
for x in A:
    if not (x['type']['name'] == 'Beast' or x['name'] in SPECIAL): continue
    ab = x['ability_scores']; sp = x.get('speed') or {}
    acts = []
    for a in x['actions']:
        t = tr(a['desc'], x['name'])
        if re.search(r'\b(the|and|creature|target|its|with)\b', t): left.append((x['name'], a['name'], t))
        acts.append({'n': ACT.get(a['name'], a['name']), 'en': a['name'], 't': {'ACTION': 'a', 'BONUS_ACTION': 'b', 'REACTION': 'r'}.get(a.get('action_type'), 'a'), 'd': t})
    trs = []
    for t0 in x['traits']:
        n, d = trait(t0['name'], t0['desc'], x['name'])
        if re.search(r'\b(the|and|creature)\b', d): left.append((x['name'], t0['name'], d))
        trs.append({'n': n, 'en': t0['name'], 'd': d})
    sk = {k: v for k, v in (x.get('skill_bonuses') or {}).items()}
    out.append({'id': x['key'].replace('srd-2024_', ''), 'n': NAMES.get(x['name'], x['name']), 'en': x['name'], 'type': TYPE.get(x['type']['name'], x['type']['name']),
        'size': SIZE.get(x['size']['name'], x['size']['name']), 'cr': x['challenge_rating'], 'ac': x['armor_class'], 'hp': x['hit_points'], 'hd': x['hit_dice'],
        'spd': {k: v for k, v in sp.items() if k in ('walk', 'fly', 'swim', 'climb', 'burrow') and v}, 'hover': bool(sp.get('hover')),
        'ab': [ab['strength'], ab['dexterity'], ab['constitution'], ab['intelligence'], ab['wisdom'], ab['charisma']],
        'sk': sk, 'pp': x.get('passive_perception'), 'dv': x.get('darkvision_range') or 0, 'bs': x.get('blindsight_range') or 0, 'ts': x.get('tremorsense_range') or 0,
        'tr': trs, 'act': acts, 'special': x['name'] in SPECIAL})
out.sort(key=lambda c: (c['cr'], c['n']))
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'creatures.json')
json.dump(out, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'creatures;', len(left), 'texts with English left')
for l in left: print(' -', l)
