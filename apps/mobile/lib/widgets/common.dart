import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/api.dart';
import '../models/course.dart';

const purple = Color(0xFF7C3AED);
void message(BuildContext context, String text) {
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text(text), behavior: SnackBarBehavior.floating),
  );
}

class AsyncPanel<T> extends StatelessWidget {
  const AsyncPanel({
    super.key,
    required this.value,
    required this.builder,
    required this.retry,
  });
  final AsyncValue<T> value;
  final Widget Function(T) builder;
  final VoidCallback retry;
  @override
  Widget build(BuildContext context) => value.when(
    data: builder,
    loading: () => const Padding(
      padding: EdgeInsets.all(50),
      child: Center(child: CircularProgressIndicator()),
    ),
    error: (e, _) => EmptyState(
      title: 'A little pause in the journey',
      text: errorMessage(e),
      action: OutlinedButton(onPressed: retry, child: const Text('Try again')),
    ),
  );
}

class EmptyState extends StatelessWidget {
  const EmptyState({
    super.key,
    required this.title,
    required this.text,
    this.action,
  });
  final String title;
  final String text;
  final Widget? action;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 40, horizontal: 20),
    child: Column(
      children: [
        const Icon(Icons.auto_stories_outlined, size: 43, color: purple),
        const SizedBox(height: 18),
        Text(
          title,
          textAlign: TextAlign.center,
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const SizedBox(height: 9),
        Text(
          text,
          textAlign: TextAlign.center,
          style: TextStyle(
            color: Theme.of(context).colorScheme.onSurfaceVariant,
            height: 1.7,
          ),
        ),
        if (action != null)
          Padding(padding: const EdgeInsets.only(top: 20), child: action),
      ],
    ),
  );
}

class CourseCover extends StatelessWidget {
  const CourseCover({super.key, required this.course, this.height = 155});
  final CourseSummary course;
  final double height;
  @override
  Widget build(BuildContext context) {
    final colors = {
      'violet': const Color(0xFFE6DBF5),
      'blue': const Color(0xFFDCE9F1),
      'orange': const Color(0xFFF2E5D0),
      'green': const Color(0xFFDAEBE2),
      'pink': const Color(0xFFEFDCE8),
      'cyan': const Color(0xFFD7E9EB),
      'yellow': const Color(0xFFF0E8CF),
    };
    final icons = {
      'code': Icons.code,
      'data': Icons.insights,
      'marketing': Icons.campaign_outlined,
      'business': Icons.work_outline,
      'photo': Icons.camera_alt_outlined,
      'communication': Icons.forum_outlined,
      'growth': Icons.eco_outlined,
    };
    return Container(
      height: height,
      width: double.infinity,
      decoration: BoxDecoration(
        color: colors[course.color] ?? const Color(0xFFE6DBF5),
      ),
      child: Stack(
        children: [
          Positioned(
            right: 30,
            top: 18,
            child: Icon(
              Icons.auto_awesome,
              size: 32,
              color: Colors.white.withValues(alpha: .65),
            ),
          ),
          Center(
            child: Transform.rotate(
              angle: -.16,
              child: Container(
                width: 80,
                height: 80,
                decoration: BoxDecoration(
                  color: const Color(0xFF76618F).withValues(alpha: .85),
                  borderRadius: BorderRadius.circular(18),
                  boxShadow: const [
                    BoxShadow(color: Colors.white54, offset: Offset(7, 7)),
                  ],
                ),
                child: Icon(
                  icons[course.json['art']] ?? Icons.interests_outlined,
                  size: 43,
                  color: Colors.white,
                ),
              ),
            ),
          ),
          Positioned(
            left: 16,
            bottom: 13,
            child: Text(
              course.category.toUpperCase(),
              style: const TextStyle(
                fontSize: 9,
                color: Color(0xFF756184),
                letterSpacing: 2,
              ),
            ),
          ),
          Positioned(
            left: 13,
            top: 13,
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: .8),
                borderRadius: BorderRadius.circular(5),
              ),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                child: Text(
                  course.level,
                  style: const TextStyle(
                    fontSize: 10,
                    color: Color(0xFF534664),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class CourseTile extends StatelessWidget {
  const CourseTile({super.key, required this.course, this.progress});
  final CourseSummary course;
  final Map? progress;
  @override
  Widget build(BuildContext context) => Card(
    clipBehavior: Clip.antiAlias,
    margin: const EdgeInsets.only(bottom: 18),
    child: InkWell(
      onTap: () => context.push(
        progress == null ? '/course/${course.id}' : '/learn/${course.id}',
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CourseCover(course: course),
          Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        course.category.toUpperCase(),
                        style: const TextStyle(
                          fontSize: 10,
                          letterSpacing: 1,
                          color: purple,
                        ),
                      ),
                    ),
                    const Icon(
                      Icons.star_rounded,
                      color: Color(0xFFFBBF24),
                      size: 15,
                    ),
                    Text(
                      ' ${course.json['rating'] ?? 4.8}',
                      style: const TextStyle(fontSize: 11),
                    ),
                  ],
                ),
                const SizedBox(height: 9),
                Text(
                  course.title,
                  style: Theme.of(context).textTheme.titleMedium
                      ?.copyWith(fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 10),
                Text(
                  'with ${course.instructor}',
                  style: const TextStyle(fontSize: 12, color: Colors.grey),
                ),
                const SizedBox(height: 16),
                if (progress != null) ...[
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '${progress!['percent']}% complete',
                        style: const TextStyle(fontSize: 11, color: purple),
                      ),
                      Text(
                        '${progress!['completedLessons']}/${progress!['totalLessons']} lessons',
                        style: const TextStyle(fontSize: 11),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  LinearProgressIndicator(
                    value: (progress!['percent'] as num) / 100,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  const SizedBox(height: 14),
                  const Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        'Continue learning',
                        style: TextStyle(
                          color: purple,
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      SizedBox(width: 8),
                      Icon(Icons.arrow_forward, size: 16, color: purple),
                    ],
                  ),
                ] else
                  Row(
                    children: [
                      const Icon(
                        Icons.menu_book_outlined,
                        size: 15,
                        color: Colors.grey,
                      ),
                      Text(
                        ' ${course.lessonCount} lessons',
                        style: const TextStyle(
                          fontSize: 11,
                          color: Colors.grey,
                        ),
                      ),
                      const Spacer(),
                      const Text(
                        'Free to learn',
                        style: TextStyle(
                          fontSize: 11,
                          color: purple,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
              ],
            ),
          ),
        ],
      ),
    ),
  );
}

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.title, {super.key, this.action});
  final String title;
  final Widget? action;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: 26, bottom: 16),
    child: Row(
      children: [
        Expanded(
          child: Text(
            title,
            style: Theme.of(context).textTheme.titleMedium
                ?.copyWith(fontWeight: FontWeight.w700),
          ),
        ),
        ?action,
      ],
    ),
  );
}
