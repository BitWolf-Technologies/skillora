import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:video_player/video_player.dart';
import 'package:url_launcher/url_launcher.dart';

import '../main.dart';
import '../core/api.dart';
import '../models/course.dart';
import '../providers/providers.dart';
import '../widgets/common.dart';

class CourseScreen extends ConsumerStatefulWidget {
  const CourseScreen({super.key, required this.id});
  final String id;
  @override
  ConsumerState<CourseScreen> createState() => _CourseState();
}

class _CourseState extends ConsumerState<CourseScreen> {
  bool busy = false;
  Future<void> enrol(Map c) async {
    if (c['enrolled'] == true) {
      context.push('/learn/${widget.id}');
      return;
    }
    setState(() => busy = true);
    try {
      await ref.read(apiProvider).post('/courses/${widget.id}/enroll');
      ref.invalidate(courseProvider(widget.id));
      refreshLearning(ref);
      if (mounted) {
        message(context, 'You’re enrolled. Let’s get started!');
        context.push('/learn/${widget.id}');
      }
    } catch (e) {
      if (mounted) {
        message(context, errorMessage(e));
      }
    } finally {
      if (mounted) {
        setState(() => busy = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) => AppFrame(
    title: 'A new possibility',
    index: 1,
    child: AsyncPanel(
      value: ref.watch(courseProvider(widget.id)),
      retry: () => ref.invalidate(courseProvider(widget.id)),
      builder: (c) => ListView(
        padding: const EdgeInsets.all(22),
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: CourseCover(course: CourseSummary(c), height: 210),
          ),
          const SizedBox(height: 22),
          Text(
            '${c['category']['name']} · ${c['level']}',
            style: const TextStyle(fontSize: 11, color: purple),
          ),
          const SizedBox(height: 12),
          Text(
            c['title'],
            style: const TextStyle(
              fontSize: 27,
              fontWeight: FontWeight.w800,
              letterSpacing: -.7,
              height: 1.35,
            ),
          ),
          const SizedBox(height: 12),
          Text(
            c['subtitle'],
            style: const TextStyle(color: Colors.grey, height: 1.8),
          ),
          const SizedBox(height: 18),
          Row(
            children: [
              const CircleAvatar(
                backgroundColor: Color(0xFFF0E7FC),
                child: Icon(Icons.person_outline, color: purple),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  'with ${c['instructor']['name']}',
                  style: const TextStyle(fontSize: 12),
                ),
              ),
              const Icon(Icons.star, size: 16, color: Colors.amber),
              Text(' ${c['rating']}'),
            ],
          ),
          const SizedBox(height: 23),
          FilledButton.icon(
            onPressed: busy ? null : () => enrol(c),
            icon: busy
                ? const SizedBox(
                    width: 17,
                    height: 17,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.arrow_forward, size: 18),
            label: Text(
              c['enrolled'] == true
                  ? 'Continue learning'
                  : 'Enrol in this course',
            ),
          ),
          const SizedBox(height: 12),
          const Center(
            child: Text(
              'Free in this demonstration · No payments',
              style: TextStyle(fontSize: 10, color: Colors.grey),
            ),
          ),
          const SectionTitle('Build a skill you can put to work.'),
          Text(
            c['description'],
            style: const TextStyle(
              fontSize: 13,
              height: 1.9,
              color: Colors.grey,
            ),
          ),
          const SectionTitle('What you’ll take away'),
          ...(c['objectives'] as List).map(
            (o) => Padding(
              padding: const EdgeInsets.only(bottom: 13),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(
                    Icons.check_circle_outline,
                    size: 18,
                    color: purple,
                  ),
                  const SizedBox(width: 9),
                  Expanded(
                    child: Text(
                      o,
                      style: const TextStyle(fontSize: 12, height: 1.7),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SectionTitle('Your learning path'),
          ...(c['modules'] as List).map(
            (m) => Card(
              child: ExpansionTile(
                initiallyExpanded: true,
                title: Text(
                  m['title'],
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                children: (m['lessons'] as List)
                    .map(
                      (l) => ListTile(
                        dense: true,
                        leading: Icon(
                          l['type'] == 'video'
                              ? Icons.play_circle_outline
                              : Icons.description_outlined,
                          size: 19,
                        ),
                        title: Text(
                          l['title'],
                          style: const TextStyle(fontSize: 12),
                        ),
                        trailing: Text(
                          '${l['durationMinutes']} min',
                          style: const TextStyle(
                            fontSize: 10,
                            color: Colors.grey,
                          ),
                        ),
                      ),
                    )
                    .toList(),
              ),
            ),
          ),
          const SectionTitle('Knowledge checks'),
          ...(c['quizzes'] as List).map(
            (q) => ListTile(
              contentPadding: EdgeInsets.zero,
              leading: const Icon(Icons.task_alt, color: purple),
              title: Text(q['title'], style: const TextStyle(fontSize: 13)),
              subtitle: Text(
                '${q['questions'].length} questions · ${q['passScore']}% to pass',
                style: const TextStyle(fontSize: 11),
              ),
            ),
          ),
          const SizedBox(height: 18),
          const Text(
            'Original fictional course content. Demonstration certificates carry no accreditation.',
            style: TextStyle(fontSize: 10, color: Colors.grey, height: 1.8),
          ),
        ],
      ),
    ),
  );
}

class LessonScreen extends ConsumerStatefulWidget {
  const LessonScreen({super.key, required this.id, this.initialLesson});
  final String id;
  final String? initialLesson;
  @override
  ConsumerState<LessonScreen> createState() => _LessonState();
}

class _LessonState extends ConsumerState<LessonScreen> {
  final lessonScroll = ScrollController();
  String? selected;
  String? viewed;
  bool busy = false;
  VideoPlayerController? video;
  @override
  void initState() {
    super.initState();
    selected = widget.initialLesson;
  }

  @override
  void dispose() {
    video?.dispose();
    lessonScroll.dispose();
    super.dispose();
  }

  Future<void> view(Map lesson) async {
    final id = lesson['_id'];
    if (viewed == id) {
      return;
    }
    viewed = id;
    final previous = video;
    video = null;
    if (mounted) setState(() {});
    await previous?.dispose();
    try {
      await ref
          .read(apiProvider)
          .post('/learning/${widget.id}/lessons/$id/view');
      if (!mounted || viewed != id) return;
      if (lesson['type'] == 'video') {
        final controller = VideoPlayerController.networkUrl(
          ref.read(apiProvider).media(lesson['videoUrl']),
        );
        video = controller;
        await controller.initialize();
        if (mounted && viewed == id) {
          setState(() {});
        } else {
          await controller.dispose();
        }
      }
    } catch (e) {
      if (mounted) {
        message(context, errorMessage(e));
      }
    }
  }

  Future<void> complete(Map d, Map lesson) async {
    setState(() => busy = true);
    try {
      final p = await ref
          .read(apiProvider)
          .post('/learning/${widget.id}/lessons/${lesson['_id']}/complete');
      ref.invalidate(lessonProvider(widget.id));
      refreshLearning(ref);
      final list = courseLessons(d['course']);
      final index = list.indexWhere((l) => l['_id'] == lesson['_id']);
      if (mounted) {
        message(
          context,
          p['complete'] == true
              ? 'Course complete! Your demo certificate is ready.'
              : 'Another step forward. Lesson completed!',
        );
        if (index + 1 < list.length) {
          setState(() => selected = list[index + 1]['_id']);
          WidgetsBinding.instance.addPostFrameCallback((_) {
            if (mounted && lessonScroll.hasClients) lessonScroll.jumpTo(0);
          });
        }
      }
    } catch (e) {
      if (mounted) {
        message(context, errorMessage(e));
      }
    } finally {
      if (mounted) {
        setState(() => busy = false);
      }
    }
  }

  Future<void> bookmark(Map d, Map l) async {
    try {
      final saved = (d['bookmarks'] as List).contains(l['_id']);
      final api = ref.read(apiProvider);
      if (saved) {
        await api.delete('/bookmarks/${widget.id}/${l['_id']}');
      } else {
        await api.post('/bookmarks', {
          'courseId': widget.id,
          'lessonId': l['_id'],
        });
      }
      ref.invalidate(lessonProvider(widget.id));
      ref.invalidate(bookmarkProvider);
      if (mounted) {
        message(
          context,
          saved ? 'Bookmark removed.' : 'Saved for another moment.',
        );
      }
    } catch (e) {
      if (mounted) {
        message(context, errorMessage(e));
      }
    }
  }

  @override
  Widget build(BuildContext context) => AppFrame(
    title: 'One step at a time',
    index: 2,
    child: AsyncPanel(
      value: ref.watch(lessonProvider(widget.id)),
      retry: () => ref.invalidate(lessonProvider(widget.id)),
      builder: (d) {
        final list = courseLessons(d['course']);
        final id =
            selected ?? d['enrollment']['lastLesson'] ?? list.first['_id'];
        final lesson = list.firstWhere(
          (l) => l['_id'] == id,
          orElse: () => list.first,
        );
        if (viewed != lesson['_id']) {
          WidgetsBinding.instance.addPostFrameCallback((_) {
            if (mounted) {
              view(lesson);
            }
          });
        }
        final done = (d['completedLessons'] as List).contains(lesson['_id']);
        return ListView(
          key: const ValueKey('lesson-player'),
          controller: lessonScroll,
          padding: const EdgeInsets.all(22),
          children: [
            Text(
              d['course']['title'],
              style: const TextStyle(fontSize: 10, color: purple),
            ),
            const SizedBox(height: 10),
            Text(
              lesson['title'],
              style: const TextStyle(
                fontSize: 26,
                fontWeight: FontWeight.w800,
                height: 1.35,
                letterSpacing: -.7,
              ),
            ),
            const SizedBox(height: 18),
            if (video?.value.isInitialized == true) ...[
              ClipRRect(
                borderRadius: BorderRadius.circular(10),
                child: AspectRatio(
                  aspectRatio: video!.value.aspectRatio,
                  child: VideoPlayer(video!),
                ),
              ),
              TextButton.icon(
                onPressed: () {
                  setState(() {
                    video!.value.isPlaying ? video!.pause() : video!.play();
                  });
                },
                icon: Icon(
                  video!.value.isPlaying ? Icons.pause : Icons.play_arrow,
                ),
                label: const Text('Original sample introduction'),
              ),
            ],
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '${lesson['durationMinutes']} minute lesson',
                  style: const TextStyle(fontSize: 11, color: Colors.grey),
                ),
                TextButton.icon(
                  onPressed: () => bookmark(d, lesson),
                  icon: Icon(
                    (d['bookmarks'] as List).contains(lesson['_id'])
                        ? Icons.bookmark
                        : Icons.bookmark_border,
                    size: 18,
                  ),
                  label: const Text(
                    'Save lesson',
                    style: TextStyle(fontSize: 12),
                  ),
                ),
              ],
            ),
            ...lesson['content']
                .toString()
                .split('\n')
                .where((line) => line.isNotEmpty)
                .map(
                  (line) => Padding(
                    padding: const EdgeInsets.only(top: 14),
                    child: Text(
                      line.replaceFirst(RegExp(r'^#{2,3} '), ''),
                      style: TextStyle(
                        fontSize: line.startsWith('## ')
                            ? 22
                            : line.startsWith('### ')
                            ? 16
                            : 13,
                        fontWeight: line.startsWith('#')
                            ? FontWeight.w700
                            : FontWeight.normal,
                        height: 1.9,
                        color: line.startsWith('#')
                            ? Theme.of(context).colorScheme.onSurface
                            : Theme.of(context).colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ),
                ),
            const SectionTitle('Take it with you'),
            ...(lesson['resources'] as List).map(
              (r) => Card(
                child: ListTile(
                  leading: const Icon(
                    Icons.description_outlined,
                    color: purple,
                  ),
                  title: Text(r['title'], style: const TextStyle(fontSize: 12)),
                  trailing: const Icon(Icons.open_in_new, size: 17),
                  onTap: () async {
                    final uri = ref.read(apiProvider).media(r['url']);
                    try {
                      if (!await launchUrl(uri)) {
                        throw Exception();
                      }
                    } catch (_) {
                      if (context.mounted) {
                        message(context, 'Could not open this resource.');
                      }
                    }
                  },
                ),
              ),
            ),
            const SizedBox(height: 24),
            FilledButton.icon(
              onPressed: busy ? null : () => complete(d, lesson),
              icon: const Icon(Icons.check, size: 18),
              label: Text(
                done ? 'Completed · Continue' : 'Mark complete & continue',
              ),
            ),
            const SectionTitle('Your learning path'),
            Text(
              '${d['progress']['percent']}% complete · Includes required assessments',
              style: const TextStyle(fontSize: 11, color: Colors.grey),
            ),
            const SizedBox(height: 10),
            LinearProgressIndicator(
              value: (d['progress']['percent'] as num) / 100,
              borderRadius: BorderRadius.circular(8),
            ),
            const SizedBox(height: 15),
            ...list.map((l) {
              final index = list.indexOf(l);
              final locked =
                  d['course']['sequential'] == true &&
                  list
                      .take(index)
                      .any(
                        (p) =>
                            p['required'] == true &&
                            !(d['completedLessons'] as List).contains(p['_id']),
                      );
              return ListTile(
                contentPadding: EdgeInsets.zero,
                selected: l['_id'] == lesson['_id'],
                selectedColor: purple,
                leading: Icon(
                  locked
                      ? Icons.lock_outline
                      : (d['completedLessons'] as List).contains(l['_id'])
                      ? Icons.check_circle
                      : Icons.play_circle_outline,
                  size: 20,
                  color: locked ? Colors.grey : purple,
                ),
                title: Text(l['title'], style: const TextStyle(fontSize: 12)),
                trailing: Text(
                  '${l['durationMinutes']} min',
                  style: const TextStyle(fontSize: 10),
                ),
                onTap: locked
                    ? null
                    : () => setState(() => selected = l['_id']),
              );
            }),
            const SectionTitle('Knowledge checks'),
            ...(d['quizzes'] as List).map(
              (q) => Card(
                child: ListTile(
                  leading: const Icon(Icons.task_alt, color: purple),
                  title: Text(q['title'], style: const TextStyle(fontSize: 12)),
                  subtitle: Text(
                    '${q['questions'].length} questions · ${q['passScore']}% to pass',
                    style: const TextStyle(fontSize: 10),
                  ),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => context.push('/quiz/${q['_id']}'),
                ),
              ),
            ),
            if (d['progress']['complete'] == true)
              FilledButton.icon(
                onPressed: () => context.push('/certificates'),
                icon: const Icon(Icons.workspace_premium_outlined),
                label: const Text('View your demo certificate'),
              ),
          ],
        );
      },
    ),
  );
}

class QuizScreen extends ConsumerStatefulWidget {
  const QuizScreen({super.key, required this.id});
  final String id;
  @override
  ConsumerState<QuizScreen> createState() => _QuizState();
}

class _QuizState extends ConsumerState<QuizScreen> {
  final quizScroll = ScrollController();
  void showStart() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && quizScroll.hasClients) quizScroll.jumpTo(0);
    });
  }

  Map<String, dynamic>? quiz, attempt, result;
  List<dynamic> history = [];
  final answers = <String, int>{};
  Object? error;
  bool busy = false;
  Timer? ticker;
  @override
  void initState() {
    super.initState();
    load();
    ticker = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted && attempt != null) {
        setState(() {});
      }
    });
  }

  @override
  void dispose() {
    ticker?.cancel();
    quizScroll.dispose();
    super.dispose();
  }

  Future<void> load() async {
    try {
      final api = ref.read(apiProvider);
      final values = await Future.wait([
        api.get('/quizzes/${widget.id}'),
        api.get('/quizzes/${widget.id}/history'),
      ]);
      if (mounted) {
        setState(() {
          quiz = Map<String, dynamic>.from(values[0]);
          history = values[1];
          error = null;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => error = e);
      }
    }
  }

  Future<void> start() async {
    setState(() => busy = true);
    try {
      final a = await ref
          .read(apiProvider)
          .post('/quizzes/${widget.id}/attempts');
      if (mounted) {
        setState(() {
          attempt = Map<String, dynamic>.from(a);
          result = null;
          answers.clear();
        });
        showStart();
      }
    } catch (e) {
      if (mounted) {
        message(context, errorMessage(e));
      }
    } finally {
      if (mounted) {
        setState(() => busy = false);
      }
    }
  }

  Future<void> submit() async {
    assert(() {
      debugPrint('Skillora quiz: submitting ${answers.length} answers.');
      return true;
    }());
    setState(() => busy = true);
    try {
      final r = await ref.read(apiProvider).post(
        '/attempts/${attempt!['_id']}/submit',
        {
          'answers': answers.entries
              .map((e) => {'question': e.key, 'selectedOption': e.value})
              .toList(),
        },
      );
      refreshLearning(ref);
      ref.invalidate(lessonProvider(quiz!['course']));
      if (mounted) {
        setState(() {
          result = Map<String, dynamic>.from(r);
          attempt = null;
        });
        showStart();
        await load();
      }
    } catch (e) {
      if (mounted) {
        message(context, errorMessage(e));
      }
    } finally {
      if (mounted) {
        setState(() => busy = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final seconds = attempt == null
        ? 0
        : DateTime.parse(attempt!['expiresAt'])
              .difference(DateTime.now())
              .inSeconds
              .clamp(0, 7200);
    return AppFrame(
      title: 'A moment to reflect',
      index: 2,
      child: error != null
          ? EmptyState(
              title: 'Let’s try that again',
              text: errorMessage(error!),
              action: TextButton(onPressed: load, child: const Text('Retry')),
            )
          : quiz == null
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              controller: quizScroll,
              padding: const EdgeInsets.all(22),
              children: [
                Text(
                  quiz!['title'],
                  style: const TextStyle(
                    fontSize: 25,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  '${quiz!['questions'].length} questions · ${quiz!['passScore']}% to pass · ${quiz!['maxAttempts']} attempts',
                  style: const TextStyle(fontSize: 11, color: Colors.grey),
                ),
                const SizedBox(height: 25),
                if (result != null) ...[
                  const Center(
                    child: Icon(
                      Icons.workspace_premium_outlined,
                      color: purple,
                      size: 65,
                    ),
                  ),
                  const SizedBox(height: 15),
                  Center(
                    child: Text(
                      '${result!['attempt']['score']}%',
                      style: const TextStyle(
                        fontSize: 58,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                  Center(
                    child: Text(
                      result!['attempt']['passed'] == true
                          ? 'Another step forward. You passed!'
                          : 'Every attempt teaches you something.',
                    ),
                  ),
                  const SizedBox(height: 20),
                  FilledButton(
                    onPressed: () {
                      ref.invalidate(lessonProvider(quiz!['course']));
                      context.pop();
                    },
                    child: const Text('Continue learning'),
                  ),
                  ...(result!['feedback'] as List).map(
                    (f) => Card(
                      child: Padding(
                        padding: const EdgeInsets.all(18),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              f['prompt'],
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            const SizedBox(height: 10),
                            Text(
                              'Correct answer: ${f['options'][f['correctOption']]['text']}',
                              style: const TextStyle(
                                fontSize: 12,
                                color: purple,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              f['explanation'],
                              style: const TextStyle(
                                fontSize: 12,
                                color: Colors.grey,
                                height: 1.8,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  TextButton(
                    onPressed: () => setState(() => result = null),
                    child: const Text('View attempt history'),
                  ),
                ] else if (attempt != null) ...[
                  Card(
                    color: Theme.of(context).colorScheme.primaryContainer,
                    child: Padding(
                      padding: const EdgeInsets.all(17),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('Attempt ${attempt!['number']}'),
                          Text(
                            '${seconds ~/ 60}:${(seconds % 60).toString().padLeft(2, '0')} remaining',
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                        ],
                      ),
                    ),
                  ),
                  if (seconds == 0)
                    const Text(
                      'Time is up. Submit to record this expired attempt.',
                      style: TextStyle(color: Colors.red, fontSize: 12),
                    ),
                  ...(attempt!['quiz']['questions'] as List)
                      .asMap()
                      .entries
                      .map((entry) {
                        final q = entry.value;
                        return Card(
                          child: Padding(
                            padding: const EdgeInsets.all(18),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'QUESTION ${entry.key + 1}',
                                  style: const TextStyle(
                                    fontSize: 9,
                                    color: purple,
                                    letterSpacing: 1,
                                  ),
                                ),
                                const SizedBox(height: 12),
                                Text(
                                  q['prompt'],
                                  style: const TextStyle(
                                    fontSize: 15,
                                    fontWeight: FontWeight.w600,
                                    height: 1.7,
                                  ),
                                ),
                                const SizedBox(height: 12),
                                RadioGroup<int>(
                                  groupValue: answers[q['_id']],
                                  onChanged: (v) {
                                    if (seconds > 0 && !busy) {
                                      setState(() => answers[q['_id']] = v!);
                                    }
                                  },
                                  child: Column(
                                    children: (q['options'] as List)
                                        .asMap()
                                        .entries
                                        .map(
                                          (o) => RadioListTile<int>(
                                            value: o.key,
                                            title: Text(
                                              o.value['text'],
                                              style: const TextStyle(
                                                fontSize: 12,
                                              ),
                                            ),
                                            contentPadding: EdgeInsets.zero,
                                          ),
                                        )
                                        .toList(),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      }),
                  const SizedBox(height: 18),
                  Text(
                    '${answers.length} of ${(attempt!['quiz']['questions'] as List).length} answered',
                    style: const TextStyle(fontSize: 12, color: Colors.grey),
                  ),
                  const SizedBox(height: 12),
                  FilledButton.icon(
                    onPressed:
                        busy ||
                            seconds > 0 &&
                                answers.length !=
                                    (attempt!['quiz']['questions'] as List)
                                        .length
                        ? null
                        : submit,
                    icon: const Icon(Icons.send_outlined, size: 18),
                    label: const Text('Submit answers'),
                  ),
                ] else ...[
                  const Icon(Icons.task_alt, size: 70, color: purple),
                  const SizedBox(height: 23),
                  const Text(
                    'A little check-in on what you’ve learned.',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 21, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 18),
                  Text(
                    '${quiz!['timeLimitSeconds'] ~/ 60} minutes. The server enforces the time limit. Correct answers and explanations appear after submission. Expired attempts score zero.',
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontSize: 12,
                      color: Colors.grey,
                      height: 1.8,
                    ),
                  ),
                  const SizedBox(height: 25),
                  FilledButton.icon(
                    onPressed: busy ? null : start,
                    icon: const Icon(Icons.play_arrow),
                    label: const Text('Begin knowledge check'),
                  ),
                  const SectionTitle('Your attempts'),
                  if (history.isEmpty)
                    const Text(
                      'A fresh start. You’ve got this.',
                      style: TextStyle(color: Colors.grey),
                    ),
                  ...history.map(
                    (a) => Card(
                      child: ListTile(
                        title: Text('Attempt ${a['number']}'),
                        subtitle: Text(
                          a['submittedAt'] == null
                              ? 'In progress or expired'
                              : DateTime.parse(a['submittedAt'])
                                    .toLocal()
                                    .toString()
                                    .substring(0, 16),
                        ),
                        trailing: Text(
                          a['submittedAt'] == null
                              ? '—'
                              : '${a['score']}% · ${a['passed'] == true ? 'Passed' : 'Try again'}',
                          style: const TextStyle(fontSize: 12, color: purple),
                        ),
                      ),
                    ),
                  ),
                ],
              ],
            ),
    );
  }
}
