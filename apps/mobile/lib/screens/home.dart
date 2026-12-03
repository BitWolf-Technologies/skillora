import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:fl_chart/fl_chart.dart';

import '../main.dart';
import '../core/api.dart';
import '../models/course.dart';
import '../providers/providers.dart';
import '../widgets/common.dart';

class WelcomeScreen extends ConsumerStatefulWidget {
  const WelcomeScreen({super.key});
  @override
  ConsumerState<WelcomeScreen> createState() => _WelcomeState();
}

class _WelcomeState extends ConsumerState<WelcomeScreen> {
  int step = 0;
  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 500),
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(28),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Row(
                    children: [
                      Icon(Icons.school_rounded, color: purple, size: 35),
                      SizedBox(width: 9),
                      Text(
                        'skillora.',
                        style: TextStyle(
                          fontSize: 30,
                          fontWeight: FontWeight.w800,
                          letterSpacing: -1.5,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 40),
                  Container(
                    height: 215,
                    width: double.infinity,
                    decoration: BoxDecoration(
                      color: const Color(0xFFF5F3FF),
                      borderRadius: BorderRadius.circular(24),
                    ),
                    child: Stack(
                      children: [
                        const Positioned(
                          top: 25,
                          right: 35,
                          child: Icon(
                            Icons.auto_awesome,
                            size: 35,
                            color: Color(0xFFB99AD9),
                          ),
                        ),
                        Center(
                          child: Transform.rotate(
                            angle: -.15,
                            child: const Icon(
                              Icons.school_rounded,
                              size: 130,
                              color: Color(0xFF80609F),
                            ),
                          ),
                        ),
                        const Positioned(
                          left: 28,
                          bottom: 25,
                          child: Icon(
                            Icons.auto_awesome,
                            color: Color(0xFFE5AF52),
                            size: 30,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 30),
                  Text(
                    [
                      'Make room for your next chapter.',
                      'Small steps. Skills that stay.',
                      'Your own space to explore.',
                    ][step],
                    style: const TextStyle(
                      fontSize: 32,
                      fontWeight: FontWeight.w800,
                      letterSpacing: -1.3,
                      height: 1.25,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    [
                      'Discover practical courses and turn a little curiosity into something extraordinary.',
                      'Learn at your own pace. Save ideas, test your knowledge, and celebrate meaningful progress.',
                      'Enter a private demo with fictional courses and people. No registration, payments or real messages.',
                    ][step],
                    style: TextStyle(
                      fontSize: 14,
                      color: Theme.of(context).colorScheme.onSurfaceVariant,
                      height: 1.8,
                    ),
                  ),
                  const SizedBox(height: 25),
                  Row(
                    children: List.generate(
                      3,
                      (i) => GestureDetector(
                        onTap: () => setState(() => step = i),
                        child: Container(
                          width: step == i ? 25 : 8,
                          height: 6,
                          margin: const EdgeInsets.only(right: 7),
                          decoration: BoxDecoration(
                            color: step == i ? purple : const Color(0xFFE2D9EE),
                            borderRadius: BorderRadius.circular(5),
                          ),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 25),
                  if (auth.hasError)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 15),
                      child: Text(
                        errorMessage(auth.error!),
                        style: const TextStyle(color: Colors.red),
                      ),
                    ),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      onPressed: () => ref.read(authProvider.notifier).demo(),
                      icon: const Icon(Icons.arrow_forward, size: 18),
                      label: const Text('Try Live Demo'),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Center(
                    child: TextButton(
                      onPressed: () => setState(() => step = (step + 1) % 3),
                      child: const Text('Explore the experience'),
                    ),
                  ),
                  const SizedBox(height: 20),
                  const Center(
                    child: Text(
                      'Demo Project — Developed by BIT-WOLF',
                      style: TextStyle(fontSize: 10, color: Colors.grey),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(authProvider).valueOrNull;
    if (user?['role'] != 'student') {
      return const MobileManagementScreen();
    }
    return AppFrame(
      title: 'skillora.',
      child: RefreshIndicator(
        onRefresh: () async {
          refreshLearning(ref);
          await ref.read(dashboardProvider.future);
        },
        child: ListView(
          padding: const EdgeInsets.fromLTRB(22, 15, 22, 25),
          children: [
            Text(
              'WELCOME BACK, ${user?['name'].split(' ')[0].toUpperCase() ?? 'LEARNER'}',
              style: const TextStyle(
                fontSize: 10,
                letterSpacing: 1.5,
                color: Colors.grey,
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'A little progress. A world of possibilities.',
              style: TextStyle(
                fontSize: 27,
                height: 1.35,
                fontWeight: FontWeight.w800,
                letterSpacing: -.9,
              ),
            ),
            const SizedBox(height: 23),
            Container(
              padding: const EdgeInsets.all(23),
              decoration: BoxDecoration(
                color: const Color(0xFFF5F3FF),
                borderRadius: BorderRadius.circular(13),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'YOUR NEXT CHAPTER STARTS HERE',
                    style: TextStyle(
                      fontSize: 8,
                      letterSpacing: 1.5,
                      color: Color(0xFF9C7AB5),
                    ),
                  ),
                  const SizedBox(height: 15),
                  const Text(
                    'Invest in yourself. Learn something new.',
                    style: TextStyle(
                      fontSize: 24,
                      height: 1.4,
                      fontWeight: FontWeight.w700,
                      color: Color(0xFF2E1065),
                      letterSpacing: -.6,
                    ),
                  ),
                  const SizedBox(height: 14),
                  FilledButton.icon(
                    onPressed: () => context.go('/discover'),
                    icon: const Icon(Icons.arrow_forward, size: 16),
                    label: const Text('Explore courses'),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 22),
            AsyncPanel(
              value: ref.watch(dashboardProvider),
              retry: () => ref.invalidate(dashboardProvider),
              builder: (d) => Column(
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: StatTile(
                          '${d['enrollments']}',
                          'Courses enrolled',
                          Icons.menu_book_outlined,
                          purple,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: StatTile(
                          '${d['completedLessons']}',
                          'Lessons completed',
                          Icons.check_circle_outline,
                          const Color(0xFF389C77),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: StatTile(
                          formatMinutes(d['minutes']),
                          'Time well invested',
                          Icons.schedule,
                          const Color(0xFFCE9343),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: StatTile(
                          '${d['streak']} days',
                          'Learning streak',
                          Icons.local_fire_department_outlined,
                          const Color(0xFFCA8742),
                        ),
                      ),
                    ],
                  ),
                  const SectionTitle('Your learning rhythm'),
                  SizedBox(
                    height: 115,
                    child: BarChart(
                      BarChartData(
                        gridData: const FlGridData(show: false),
                        borderData: FlBorderData(show: false),
                        titlesData: const FlTitlesData(show: false),
                        barGroups: List.generate(7, (i) {
                          final day = DateTime.now()
                              .toUtc()
                              .subtract(Duration(days: 6 - i))
                              .toIso8601String()
                              .substring(0, 10);
                          final rows = (d['activity'] as List).where(
                            (a) => a['_id'] == day,
                          );
                          final minutes = rows.isEmpty
                              ? 0
                              : rows.first['minutes'];
                          return BarChartGroupData(
                            x: i,
                            barRods: [
                              BarChartRodData(
                                toY: (minutes as num).toDouble(),
                                color: const Color(0xFFB092DA),
                                width: 22,
                                borderRadius: BorderRadius.circular(5),
                              ),
                            ],
                          );
                        }),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            SectionTitle(
              'Pick up where you left off',
              action: TextButton(
                onPressed: () => context.go('/learning'),
                child: const Text('View all'),
              ),
            ),
            AsyncPanel(
              value: ref.watch(learningProvider),
              retry: () => ref.invalidate(learningProvider),
              builder: (items) => items.isEmpty
                  ? const EmptyState(
                      title: 'Your next chapter awaits',
                      text: 'Enrol in a course to begin.',
                    )
                  : Column(
                      children: items
                          .take(2)
                          .map(
                            (e) => CourseTile(
                              course: CourseSummary(
                                Map<String, dynamic>.from(e['course']),
                              ),
                              progress: e['progress'],
                            ),
                          )
                          .toList(),
                    ),
            ),
            const SizedBox(height: 15),
            const Center(
              child: Text(
                'Demo Project — Developed by BIT-WOLF',
                style: TextStyle(fontSize: 9, color: Colors.grey),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class StatTile extends StatelessWidget {
  const StatTile(this.value, this.label, this.icon, this.color, {super.key});
  final String value, label;
  final IconData icon;
  final Color color;
  @override
  Widget build(BuildContext context) => Card(
    margin: EdgeInsets.zero,
    child: Padding(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 21,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                Text(
                  label,
                  style: const TextStyle(fontSize: 9, color: Colors.grey),
                ),
              ],
            ),
          ),
        ],
      ),
    ),
  );
}

class DiscoverScreen extends ConsumerStatefulWidget {
  const DiscoverScreen({super.key});
  @override
  ConsumerState<DiscoverScreen> createState() => _DiscoverState();
}

class _DiscoverState extends ConsumerState<DiscoverScreen> {
  final search = TextEditingController();
  String query = '', category = '', sort = 'popular', level = '';
  int page = 1;
  late Future<dynamic> future;
  @override
  void initState() {
    super.initState();
    load();
  }

  void load() {
    future = ref.read(apiProvider).get('/courses', {
      'search': query,
      'category': category,
      'level': level,
      'sort': sort,
      'page': page,
      'limit': 8,
    });
  }

  void refresh() {
    setState(load);
  }

  @override
  void dispose() {
    search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final categories = ref.watch(categoryProvider);
    return AppFrame(
      title: 'Find your next possibility.',
      index: 1,
      child: ListView(
        padding: const EdgeInsets.all(22),
        children: [
          const Text(
            'Practical skills. Fresh perspectives. A little inspiration for what’s next.',
            style: TextStyle(color: Colors.grey, height: 1.8),
          ),
          const SizedBox(height: 20),
          TextField(
            controller: search,
            textInputAction: TextInputAction.search,
            onSubmitted: (v) {
              query = v;
              page = 1;
              refresh();
            },
            decoration: InputDecoration(
              hintText: 'What are you curious about?',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: IconButton(
                tooltip: 'Search courses',
                onPressed: () {
                  query = search.text;
                  page = 1;
                  refresh();
                },
                icon: const Icon(Icons.arrow_forward),
              ),
            ),
          ),
          const SizedBox(height: 18),
          categories.when(
            data: (items) => SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children:
                    [
                          {'name': 'All topics', '_id': ''},
                          ...items,
                        ]
                        .map(
                          (c) => Padding(
                            padding: const EdgeInsets.only(right: 7),
                            child: ChoiceChip(
                              label: Text(
                                c['name'],
                                style: const TextStyle(fontSize: 11),
                              ),
                              selected: category == c['_id'],
                              onSelected: (_) {
                                category = c['_id'];
                                page = 1;
                                refresh();
                              },
                            ),
                          ),
                        )
                        .toList(),
              ),
            ),
            error: (e, _) => Text(errorMessage(e)),
            loading: () => const LinearProgressIndicator(),
          ),
          const SizedBox(height: 15),
          Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<String>(
                  initialValue: level,
                  isExpanded: true,
                  decoration: const InputDecoration(
                    labelText: 'Level',
                    contentPadding: EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 9,
                    ),
                  ),
                  items: ['', 'Beginner', 'Intermediate', 'Advanced']
                      .map(
                        (v) => DropdownMenuItem(
                          value: v,
                          child: Text(
                            v.isEmpty ? 'All levels' : v,
                            style: const TextStyle(fontSize: 12),
                          ),
                        ),
                      )
                      .toList(),
                  onChanged: (v) {
                    level = v!;
                    page = 1;
                    refresh();
                  },
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: DropdownButtonFormField<String>(
                  initialValue: sort,
                  isExpanded: true,
                  decoration: const InputDecoration(
                    labelText: 'Sort',
                    contentPadding: EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 9,
                    ),
                  ),
                  items: const [
                    DropdownMenuItem(
                      value: 'popular',
                      child: Text(
                        'Recommended',
                        style: TextStyle(fontSize: 12),
                      ),
                    ),
                    DropdownMenuItem(
                      value: 'newest',
                      child: Text('Newest', style: TextStyle(fontSize: 12)),
                    ),
                    DropdownMenuItem(
                      value: 'title',
                      child: Text(
                        'Course name',
                        style: TextStyle(fontSize: 12),
                      ),
                    ),
                  ],
                  onChanged: (v) {
                    sort = v!;
                    page = 1;
                    refresh();
                  },
                ),
              ),
            ],
          ),
          const SizedBox(height: 22),
          FutureBuilder(
            future: future,
            builder: (context, snapshot) {
              if (snapshot.hasError) {
                return EmptyState(
                  title: 'Let’s try that again',
                  text: errorMessage(snapshot.error!),
                  action: TextButton(
                    onPressed: refresh,
                    child: const Text('Retry'),
                  ),
                );
              }
              if (!snapshot.hasData) {
                return const Padding(
                  padding: EdgeInsets.all(40),
                  child: Center(child: CircularProgressIndicator()),
                );
              }
              final d = snapshot.data;
              return Column(
                children: [
                  if ((d['items'] as List).isEmpty)
                    const EmptyState(
                      title: 'Nothing here just yet',
                      text: 'Try another topic or a different search.',
                    ),
                  ...(d['items'] as List).map(
                    (c) => CourseTile(
                      course: CourseSummary(Map<String, dynamic>.from(c)),
                    ),
                  ),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      IconButton(
                        tooltip: 'Previous page',
                        onPressed: page > 1
                            ? () {
                                page--;
                                refresh();
                              }
                            : null,
                        icon: const Icon(Icons.arrow_back),
                      ),
                      Text(
                        '${d['total']} courses · $page / ${d['pages']}',
                        style: const TextStyle(
                          fontSize: 11,
                          color: Colors.grey,
                        ),
                      ),
                      IconButton(
                        tooltip: 'Next page',
                        onPressed: page < d['pages']
                            ? () {
                                page++;
                                refresh();
                              }
                            : null,
                        icon: const Icon(Icons.arrow_forward),
                      ),
                    ],
                  ),
                ],
              );
            },
          ),
        ],
      ),
    );
  }
}

class MyLearningScreen extends ConsumerWidget {
  const MyLearningScreen({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) => AppFrame(
    title: 'Your learning journey',
    index: 2,
    child: ListView(
      padding: const EdgeInsets.all(22),
      children: [
        const Text(
          'Every small step is a step forward.',
          style: TextStyle(color: Colors.grey),
        ),
        const SizedBox(height: 22),
        AsyncPanel(
          value: ref.watch(learningProvider),
          retry: () => ref.invalidate(learningProvider),
          builder: (items) => items.isEmpty
              ? EmptyState(
                  title: 'Your journey starts here',
                  text: 'Explore a course and make your next small step.',
                  action: FilledButton(
                    onPressed: () => context.go('/discover'),
                    child: const Text('Find a course'),
                  ),
                )
              : Column(
                  children: items
                      .map(
                        (e) => CourseTile(
                          course: CourseSummary(
                            Map<String, dynamic>.from(e['course']),
                          ),
                          progress: e['progress'],
                        ),
                      )
                      .toList(),
                ),
        ),
      ],
    ),
  );
}

class MobileManagementScreen extends ConsumerWidget {
  const MobileManagementScreen({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) => AppFrame(
    title: 'Your learning community',
    child: ListView(
      padding: const EdgeInsets.all(22),
      children: [
        const Text(
          'Workspace insights on the go. Full course authoring and administration are available in the Next.js web dashboard.',
          style: TextStyle(color: Colors.grey, height: 1.8),
        ),
        const SizedBox(height: 20),
        AsyncPanel(
          value: ref.watch(dashboardProvider),
          retry: () => ref.invalidate(dashboardProvider),
          builder: (d) => Column(
            children: [
              Row(
                children: [
                  Expanded(
                    child: StatTile(
                      '${d['students']}',
                      'Students',
                      Icons.people_outline,
                      purple,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: StatTile(
                      '${d['courses']}',
                      'Courses',
                      Icons.menu_book_outlined,
                      Colors.blue,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: StatTile(
                      '${d['averageScore']}%',
                      'Average quiz score',
                      Icons.check_circle_outline,
                      Colors.green,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: StatTile(
                      '${d['completionRate']}%',
                      'Completion rate',
                      Icons.insights,
                      Colors.orange,
                    ),
                  ),
                ],
              ),
              const SectionTitle('Popular courses'),
              ...(d['popular'] as List).map(
                (c) => Card(
                  child: ListTile(
                    title: Text(
                      c['title'],
                      style: const TextStyle(fontSize: 13),
                    ),
                    trailing: Text(
                      '${c['enrollments']} learners',
                      style: const TextStyle(fontSize: 11),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
        const SectionTitle('Student activity'),
        FutureBuilder(
          future: ref.read(apiProvider).get('/learners', {
            'search': 'Alex Morgan',
          }),
          builder: (context, s) {
            if (s.hasError) {
              return Text(errorMessage(s.error!));
            }
            if (!s.hasData) {
              return const LinearProgressIndicator();
            }
            return Column(
              children: (s.data['items'] as List)
                  .map(
                    (e) => Card(
                      child: ListTile(
                        isThreeLine: true,
                        title: Text(e['user']['name']),
                        subtitle: Text(
                          '${e['course']['title']} · ${e['progress']['percent']}% complete · ${e['attempts'].length} graded quiz attempts',
                        ),
                        trailing: const Icon(Icons.school_outlined),
                      ),
                    ),
                  )
                  .toList(),
            );
          },
        ),
      ],
    ),
  );
}
