"""The 2-minute script, as spoken. (id, spoken text for the stand-in voice, speed, gap after in s, section)
Sources per line: ../SCRIPT.md. Spellings here are for the Kokoro stand-in (e.g. 'G T A six')."""
L = [
 # COLD OPEN: real clips carry it; the narrator speaks sparingly over them
 ('l01', "You've seen this.",                                                       1.00, 1.6, 'cold'),
 ('l02', "Eleven hundred feet above Shanghai, in a safety harness, opening his stream in Mandarin.", 1.02, 1.0, 'cold'),
 ('l03', "And you've seen this.",                                                    1.00, 1.3, 'cold'),
 ('l04', "Stranded way out at sea in G T A six, and a dog on a jet ski comes to save you.", 1.02, 0.9, 'cold'),
 ('l05', "You know both of these.",                                                  0.95, 0.9, 'cold'),
 # MASCOT CUTS IN
 ('l06', "Okay. Be honest.",                                                         0.95, 0.35, 'cutin'),
 ('l07', "Most of you never watched that stream.",                                   1.00, 0.45, 'cutin'),
 ('l08', "It ran five hours and forty minutes.",                                     0.98, 0.5, 'cutin'),
 ('l09', "You saw a few seconds.",                                                   0.95, 0.9, 'cutin'),
 ('l10', "And most of you have never played G T A six.",                             1.00, 0.35, 'cutin'),
 ('l11', "Me neither. I'm a voice in your head. I don't own a P S five.",           1.05, 0.6, 'cutin'),
 ('l12', "So why does your brain already know them?",                                0.95, 0.5, 'cutin'),
 # TITLE
 ('l13', "Why does the algorithm keep showing you, I Show Speed, and G T A six?",   0.95, 1.1, 'title'),
 ('l14', "I'm your hunch. The little voice that goes, wait. Why do I know this?",   1.00, 0.3, 'title'),
 ('l15', "Let's find out.",                                                          1.00, 0.9, 'title'),
 # HOW A CLIP REACHES YOU
 ('l16', "Start with the stream. Five hours and forty minutes.",                     1.00, 0.4, 'clip'),
 ('l17', "Somebody cuts out the loudest few seconds, and posts it.",                 1.00, 0.3, 'clip'),
 ('l18', "Then another account posts it. Then another.",                             1.05, 0.6, 'clip'),
 ('l19', "The people doing the cutting are called clippers.",                        1.00, 0.3, 'clip'),
 ('l20', "And for a lot of them, it's a paid job.",                                  0.97, 0.5, 'clip'),
 ('l21', "Bloomberg reported that Mister Beast's team pays clippers by the view.",  1.00, 1.1, 'clip'),
 # GTA 6
 ('l22', "G T A six got the same treatment.",                                        1.00, 0.4, 'gta'),
 ('l23', "One clipping marketplace says that three days after launch, thirteen G T A six campaigns had over thirteen thousand approved clips.", 1.03, 0.35, 'gta'),
 ('l24', "More than a hundred and fifty million views.",                             0.95, 0.7, 'gta'),
 ('l25', "Who was paying? Streamer teams. Clipping agencies. Music teams.",          1.00, 0.4, 'gta'),
 ('l26', "Not Rockstar, the marketplace says.",                                      0.97, 0.4, 'gta'),
 ('l27', "I went looking for a report that Rockstar pays for clips. I didn't find one.", 1.00, 0.8, 'gta'),
 ('l28', "So no, clippers aren't villains. They're distributors.",                   1.00, 0.3, 'gta'),
 ('l29', "Like the guy who restocks the soda machine. It's a job.",                  1.02, 1.0, 'gta'),
 # THE TURN
 ('l30', "But here's where it gets weird.",                                          0.92, 0.8, 'turn'),
 ('l31', "Once a clip is on your feed, you can't tell who put it there.",            0.95, 0.4, 'turn'),
 ('l32', "A fan? A paid clipper? A brand?",                                          0.95, 0.8, 'turn'),
 ('l33', "Ads used to be the thing you skip.",                                       1.00, 0.5, 'turn'),
 ('l34', "Now it might be the logo in the corner. Or the can on the desk.",          0.97, 1.0, 'turn'),
 # THE GAME, TEASED
 ('l35', "So. Let's play a game.",                                                   1.00, 0.3, 'game'),
 ('l36', "Three things that blew up online. Three seconds each.",                    1.02, 0.3, 'game'),
 ('l37', "Organic, or marketing?",                                                   0.92, 0.4, 'game'),
 ('l38', "Let's see how good your hunch really is.",                                 1.00, 2.5, 'game'),
]
# Extra holds placed BEFORE a line (s): room for real clip audio, title hold, etc.
PRE = {'l01': 2.6, 'l03': 0.4, 'l06': 1.1, 'l13': 0.6, 'l16': 0.6, 'l22': 0.3, 'l30': 0.5, 'l35': 0.3}
